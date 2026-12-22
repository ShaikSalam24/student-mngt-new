from rest_framework.permissions import BasePermission


class IsAdmin(BasePermission):
    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.role in {"ADMIN", "SUPER_ADMIN"}
        )


class IsAdminOrStudent(BasePermission):
    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.role in {"ADMIN", "SUPER_ADMIN", "STUDENT"}
        )


class IsAdminOrStudentOrParent(BasePermission):
    def has_permission(self, request, view):
        if request.method in {"GET", "HEAD", "OPTIONS"}:
            return bool(
                request.user
                and request.user.is_authenticated
                and request.user.role
                in {"ADMIN", "SUPER_ADMIN", "STUDENT", "PARENT"}
            )

        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.role in {"ADMIN", "SUPER_ADMIN", "STUDENT"}
        )


class IsAdminOrFaculty(BasePermission):
    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.role in {"ADMIN", "SUPER_ADMIN", "FACULTY"}
        )


class IsAdminOrParent(BasePermission):
    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.role in {"ADMIN", "SUPER_ADMIN", "PARENT"}
        )


class IsAdminOrReadOnly(BasePermission):
    def has_permission(self, request, view):
        if request.method in {"GET", "HEAD", "OPTIONS"}:
            return bool(request.user and request.user.is_authenticated)

        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.role in {"ADMIN", "SUPER_ADMIN"}
        )
