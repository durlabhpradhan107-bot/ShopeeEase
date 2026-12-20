from django.conf import settings
from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle
from rest_framework.views import APIView
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import RefreshToken

from .permissions import IsAdminStaff
from .serializers import AdminLoginSerializer, AdminUserProfileSerializer, log_audit_event


class AdminLoginThrottle(AnonRateThrottle):
    scope = 'admin_login'


class PasswordResetThrottle(AnonRateThrottle):
    scope = 'password_reset'


def _set_refresh_cookie(response, refresh_token):
    response.set_cookie(
        key=settings.SIMPLE_JWT.get('AUTH_COOKIE', 'refresh_token'),
        value=str(refresh_token),
        max_age=int(settings.SIMPLE_JWT['REFRESH_TOKEN_LIFETIME'].total_seconds()),
        httponly=True,
        secure=settings.SIMPLE_JWT.get('AUTH_COOKIE_SECURE', not settings.DEBUG),
        samesite=settings.SIMPLE_JWT.get('AUTH_COOKIE_SAMESITE', 'Strict'),
        path='/api/admin/',
    )


def _clear_refresh_cookie(response):
    response.delete_cookie(
        key=settings.SIMPLE_JWT.get('AUTH_COOKIE', 'refresh_token'),
        path='/api/admin/',
        samesite=settings.SIMPLE_JWT.get('AUTH_COOKIE_SAMESITE', 'Strict'),
    )


class AdminLoginView(APIView):
    permission_classes = [AllowAny]
    throttle_classes = [AdminLoginThrottle]

    def post(self, request):
        serializer = AdminLoginSerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data['user']

        refresh = RefreshToken.for_user(user)
        user_data = AdminUserProfileSerializer(user).data

        response = Response(
            {
                'access': str(refresh.access_token),
                'user': user_data,
            },
            status=status.HTTP_200_OK,
        )
        _set_refresh_cookie(response, refresh)
        return response


class AdminTokenRefreshView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        cookie_name = settings.SIMPLE_JWT.get('AUTH_COOKIE', 'refresh_token')
        raw_refresh = request.COOKIES.get(cookie_name)
        if not raw_refresh:
            return Response(
                {'detail': 'Refresh token cookie not provided.'},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        try:
            old_refresh = RefreshToken(raw_refresh)
            user_id = old_refresh.get('user_id')
            from django.contrib.auth import get_user_model
            User = get_user_model()
            user = User.objects.filter(id=user_id, is_active=True).first()
            if not user or not (user.is_admin_staff or user.is_superuser):
                return Response(
                    {'detail': 'User is not authorized for admin access.'},
                    status=status.HTTP_403_FORBIDDEN,
                )

            if settings.SIMPLE_JWT.get('BLACKLIST_AFTER_ROTATION', True):
                old_refresh.blacklist()

            new_refresh = RefreshToken.for_user(user)
            response = Response(
                {'access': str(new_refresh.access_token)},
                status=status.HTTP_200_OK,
            )
            _set_refresh_cookie(response, new_refresh)
            return response
        except TokenError:
            response = Response(
                {'detail': 'Invalid or expired refresh token.'},
                status=status.HTTP_401_UNAUTHORIZED,
            )
            _clear_refresh_cookie(response)
            return response


class AdminLogoutView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        cookie_name = settings.SIMPLE_JWT.get('AUTH_COOKIE', 'refresh_token')
        raw_refresh = request.COOKIES.get(cookie_name)
        if raw_refresh:
            try:
                token = RefreshToken(raw_refresh)
                token.blacklist()
            except TokenError:
                pass

        log_audit_event(
            request,
            'ADMIN_LOGOUT',
            user=request.user if request.user.is_authenticated else None,
            success=True,
            detail='Logged out and cleared refresh cookie.',
        )
        response = Response({'detail': 'Logged out successfully.'}, status=status.HTTP_200_OK)
        _clear_refresh_cookie(response)
        return response


class AdminMeView(APIView):
    permission_classes = [IsAdminStaff]

    def get(self, request):
        serializer = AdminUserProfileSerializer(request.user)
        return Response(serializer.data, status=status.HTTP_200_OK)
