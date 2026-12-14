from rest_framework.permissions import BasePermission


def is_super_admin(user):
    return bool(user and user.is_authenticated and (user.role == 'admin' or user.is_superuser))


def is_active_user(user):
    return bool(user and user.is_authenticated and user.account_status == 'active')


class IsCustomer(BasePermission):
    def has_permission(self, request, view):
        return is_active_user(request.user) and request.user.role == 'customer'


class IsAgentOrOwner(BasePermission):
    def has_permission(self, request, view):
        return is_active_user(request.user) and request.user.role in ('agent', 'admin')


class IsSuperAdmin(BasePermission):
    def has_permission(self, request, view):
        return is_active_user(request.user) and is_super_admin(request.user)


class IsPropertyOwnerOrAdmin(BasePermission):
    def has_object_permission(self, request, view, obj):
        if is_super_admin(request.user):
            return True
        return obj.owner_id == request.user.id
