
from rest_framework.permissions import BasePermission


class IsSuperAdmin(BasePermission):
    message = "Only Super Admin can access this resource."

    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and request.user.role == "SUPER_ADMIN"
        )


class IsAdmin(BasePermission):
    message = "Only Admin can access this resource."

    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and request.user.role in ["SUPER_ADMIN", "ADMIN"]
        )


class IsStudent(BasePermission):
    message = "Only students can access this resource."

    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and request.user.role == "STUDENT"
        )


class IsFaculty(BasePermission):
    message = "Only faculty members can access this resource."

    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and request.user.role == "FACULTY"
        )


class IsParent(BasePermission):
    message = "Only parents can access this resource."

    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and request.user.role == "PARENT"
        )
