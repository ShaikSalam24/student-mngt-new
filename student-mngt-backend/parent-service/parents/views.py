from rest_framework import viewsets

from shared.permissions import IsAdminOrParent

from .models import ParentProfile, StudentParentRelationship
from .serializers import (
    ParentProfileSerializer,
    StudentParentRelationshipSerializer,
)


class ParentProfileViewSet(viewsets.ModelViewSet):
    queryset = ParentProfile.objects.all()
    serializer_class = ParentProfileSerializer
    permission_classes = [IsAdminOrParent]

    def get_queryset(self):
        queryset = super().get_queryset()
        if self.request.user.role == "PARENT":
            return queryset.filter(auth_user_id=self.request.user.pk)
        return queryset

    def perform_create(self, serializer):
        if self.request.user.role == "PARENT":
            serializer.save(auth_user_id=self.request.user.pk)
        else:
            serializer.save()

    def perform_update(self, serializer):
        if self.request.user.role == "PARENT":
            serializer.save(auth_user_id=self.request.user.pk)
        else:
            serializer.save()


class StudentParentRelationshipViewSet(viewsets.ModelViewSet):
    queryset = StudentParentRelationship.objects.select_related("parent")
    serializer_class = StudentParentRelationshipSerializer
    permission_classes = [IsAdminOrParent]

    def get_queryset(self):
        queryset = super().get_queryset()
        if self.request.user.role == "PARENT":
            return queryset.filter(parent__auth_user_id=self.request.user.pk)
        return queryset
