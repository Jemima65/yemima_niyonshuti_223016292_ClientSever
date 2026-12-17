from rest_framework.permissions import BasePermission

class IsHost(BasePermission):
    message = "Only hosts can do this."
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated
                    and request.user.role == "host")

class IsGuest(BasePermission):
    message = "Only guests can do this."
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated
                    and request.user.role == "guest")