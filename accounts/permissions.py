from rest_framework.permissions import BasePermission


def _is_active_admin_staff(user):
    return bool(
        user
        and user.is_authenticated
        and user.is_active
        and (user.is_admin_staff or user.is_superuser)
    )


def _in_group(user, group_name):
    return user.groups.filter(name=group_name).exists()


class IsAdminStaff(BasePermission):
    """Allows access only to active admin staff or superusers."""

    message = 'Admin staff privileges are required.'

    def has_permission(self, request, view):
        return _is_active_admin_staff(request.user)


class IsSuperAdmin(BasePermission):
    """Full access to everything (users, roles, billing, settings, products, orders)."""

    message = 'Super Admin privileges are required.'

    def has_permission(self, request, view):
        return _is_active_admin_staff(request.user) and request.user.is_superuser


class IsStoreManager(BasePermission):
    """Can manage products, inventory, categories, discounts, and process/refund orders."""

    message = 'Store Manager privileges are required.'

    def has_permission(self, request, view):
        if not _is_active_admin_staff(request.user):
            return False
        return request.user.is_superuser or _in_group(request.user, 'Store Manager')


class IsOrderFulfillment(BasePermission):
    """Can view orders, update shipping statuses, and view customer details."""

    message = 'Order Fulfillment / Support privileges are required.'

    def has_permission(self, request, view):
        if not _is_active_admin_staff(request.user):
            return False
        return request.user.is_superuser or _in_group(request.user, 'Order Fulfillment')


class IsContentEditor(BasePermission):
    """Can create and edit product descriptions, banners, and blog posts."""

    message = 'Content Editor privileges are required.'

    def has_permission(self, request, view):
        if not _is_active_admin_staff(request.user):
            return False
        return request.user.is_superuser or _in_group(request.user, 'Content Editor')


class HasRequiredPermission(BasePermission):
    """
    Checks Django model permissions defined on the view via `required_permissions`
    (e.g. `required_permissions = ['store.change_product']` or a dict per HTTP method).
    """

    def has_permission(self, request, view):
        if not _is_active_admin_staff(request.user):
            return False
        if request.user.is_superuser:
            return True

        required = getattr(view, 'required_permissions', None)
        if not required:
            return True
        if isinstance(required, dict):
            perms = required.get(request.method, [])
        else:
            perms = required

        return request.user.has_perms(perms)
