from datetime import timedelta
from django.contrib.auth import authenticate
from django.utils import timezone
from rest_framework import serializers
from rest_framework.exceptions import AuthenticationFailed, PermissionDenied
from .models import AdminAuditLog, CustomUser

MAX_FAILED_ATTEMPTS = 5
LOCKOUT_MINUTES = 15


def get_client_ip(request):
    if not request:
        return None
    forwarded = request.META.get('HTTP_X_FORWARDED_FOR')
    if forwarded:
        return forwarded.split(',')[0].strip()
    return request.META.get('REMOTE_ADDR')


def log_audit_event(request, action, *, user=None, email='', success=False, detail=''):
    user_agent = (request.META.get('HTTP_USER_AGENT', '')[:255]) if request else ''
    AdminAuditLog.objects.create(
        user=user,
        email=email or (user.email if user else ''),
        action=action,
        ip_address=get_client_ip(request),
        user_agent=user_agent,
        success=success,
        detail=detail[:255],
    )


class AdminLoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, trim_whitespace=False)

    def validate(self, attrs):
        request = self.context.get('request')
        email = attrs.get('email', '').strip().lower()
        password = attrs.get('password')

        existing_user = CustomUser.objects.filter(email=email).first()
        if existing_user and existing_user.locked_until and existing_user.locked_until > timezone.now():
            log_audit_event(
                request,
                'ADMIN_LOGIN_LOCKED',
                user=existing_user,
                email=email,
                success=False,
                detail='Account temporarily locked due to failed attempts.',
            )
            raise PermissionDenied('Account temporarily locked due to multiple failed login attempts. Try again later.')

        user = authenticate(
            request=request,
            username=email,
            password=password,
        )
        if user is None:
            if existing_user:
                existing_user.failed_login_attempts += 1
                if existing_user.failed_login_attempts >= MAX_FAILED_ATTEMPTS:
                    existing_user.locked_until = timezone.now() + timedelta(minutes=LOCKOUT_MINUTES)
                existing_user.save(update_fields=['failed_login_attempts', 'locked_until'])
            log_audit_event(
                request,
                'ADMIN_LOGIN_FAILED',
                user=existing_user,
                email=email,
                success=False,
                detail='Invalid credentials.',
            )
            raise AuthenticationFailed('Invalid email or password.')

        if not user.is_active:
            log_audit_event(
                request,
                'ADMIN_LOGIN_DISABLED',
                user=user,
                email=email,
                success=False,
                detail='Inactive account.',
            )
            raise PermissionDenied('This account is disabled.')

        # Strictly separate regular shoppers from admin panel staff
        if not (user.is_admin_staff or user.is_superuser):
            log_audit_event(
                request,
                'ADMIN_LOGIN_FORBIDDEN',
                user=user,
                email=email,
                success=False,
                detail='Non-staff shopper blocked at admin login.',
            )
            raise PermissionDenied('You do not have permission to access the admin panel.')

        if user.failed_login_attempts or user.locked_until:
            user.failed_login_attempts = 0
            user.locked_until = None
            user.save(update_fields=['failed_login_attempts', 'locked_until'])

        log_audit_event(
            request,
            'ADMIN_LOGIN_SUCCESS',
            user=user,
            email=email,
            success=True,
            detail='Authenticated successfully.',
        )
        attrs['user'] = user
        return attrs


class AdminUserProfileSerializer(serializers.ModelSerializer):
    groups = serializers.SlugRelatedField(many=True, read_only=True, slug_field='name')
    permissions = serializers.SerializerMethodField()

    class Meta:
        model = CustomUser
        fields = (
            'id',
            'email',
            'first_name',
            'last_name',
            'is_superuser',
            'is_admin_staff',
            'groups',
            'permissions',
        )

    def get_permissions(self, obj):
        return sorted(obj.get_all_permissions())
