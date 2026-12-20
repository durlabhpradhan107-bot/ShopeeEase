from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import AdminAuditLog, CustomUser


@admin.register(CustomUser)
class CustomUserAdmin(UserAdmin):
    model = CustomUser
    list_display = ('email', 'is_admin_staff', 'is_staff', 'is_superuser', 'is_active')
    list_filter = ('is_admin_staff', 'is_staff', 'is_superuser', 'is_active', 'groups')
    search_fields = ('email', 'first_name', 'last_name')
    ordering = ('email',)

    fieldsets = (
        (None, {'fields': ('email', 'password')}),
        ('Personal Info', {'fields': ('first_name', 'last_name')}),
        (
            'Permissions',
            {
                'fields': (
                    'is_active',
                    'is_admin_staff',
                    'is_staff',
                    'is_superuser',
                    'groups',
                    'user_permissions',
                ),
            },
        ),
        ('Important dates', {'fields': ('last_login', 'date_joined')}),
    )

    add_fieldsets = (
        (
            None,
            {
                'classes': ('wide',),
                'fields': (
                    'email',
                    'password1',
                    'password2',
                    'is_admin_staff',
                    'is_staff',
                    'is_active',
                    'groups',
                ),
            },
        ),
    )


@admin.register(AdminAuditLog)
class AdminAuditLogAdmin(admin.ModelAdmin):
    list_display = ('created_at', 'action', 'email', 'success', 'ip_address', 'detail')
    list_filter = ('action', 'success', 'created_at')
    search_fields = ('email', 'ip_address', 'detail')
    readonly_fields = ('user', 'email', 'action', 'ip_address', 'user_agent', 'success', 'detail', 'created_at')

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False
