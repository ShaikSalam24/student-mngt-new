from rest_framework import viewsets
from rest_framework.exceptions import PermissionDenied

from shared.permissions import IsAdminOrFaculty, IsAdminOrReadOnly

from .models import Department, FacultyProfile, TeachingAssignment
from .serializers import (
    DepartmentSerializer,
    FacultyProfileSerializer,
    TeachingAssignmentSerializer,
)


class DepartmentViewSet(viewsets.ModelViewSet):
    queryset = Department.objects.all()
    serializer_class = DepartmentSerializer
    permission_classes = [IsAdminOrReadOnly]


class FacultyProfileViewSet(viewsets.ModelViewSet):
    queryset = FacultyProfile.objects.select_related("department")
    serializer_class = FacultyProfileSerializer
    permission_classes = [IsAdminOrFaculty]

    def get_queryset(self):
        queryset = super().get_queryset()
        if self.request.user.role == "FACULTY":
            return queryset.filter(auth_user_id=self.request.user.pk)
        return queryset

    def perform_create(self, serializer):
        if self.request.user.role == "FACULTY":
            serializer.save(auth_user_id=self.request.user.pk)
        else:
            serializer.save()

    def perform_update(self, serializer):
        if self.request.user.role == "FACULTY":
            serializer.save(auth_user_id=self.request.user.pk)
        else:
            serializer.save()


class TeachingAssignmentViewSet(viewsets.ModelViewSet):
    queryset = TeachingAssignment.objects.select_related(
        "faculty",
        "faculty__department",
    )
    serializer_class = TeachingAssignmentSerializer
    permission_classes = [IsAdminOrFaculty]

    def get_queryset(self):
        queryset = super().get_queryset()
        if self.request.user.role == "FACULTY":
            return queryset.filter(faculty__auth_user_id=self.request.user.pk)
        return queryset

    def check_permissions(self, request):
        super().check_permissions(request)
        if (
            request.user.role == "FACULTY"
            and request.method not in {"GET", "HEAD", "OPTIONS"}
        ):
            raise PermissionDenied(
                "Teaching assignments are managed by administrators."
            )
