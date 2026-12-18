from rest_framework import permissions

class IsAdminUserRole(permissions.BasePermission):
    """
    Allows access only to cinema admin users or superusers.
    """
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.is_cinema_admin)


class IsOwnerOrAdmin(permissions.BasePermission):
    """
    Object-level permission to allow owners of an object or admins to view/edit it.
    """
    def has_object_permission(self, request, view, obj):
        if not request.user or not request.user.is_authenticated:
            return False
        if request.user.is_cinema_admin:
            return True
        if hasattr(obj, 'user'):
            return obj.user == request.user
        return False
