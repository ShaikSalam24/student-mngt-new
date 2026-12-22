from rest_framework import serializers

from .models import ParentProfile, StudentParentRelationship


class ParentProfileSerializer(serializers.ModelSerializer):
    auth_user_id = serializers.UUIDField(required=False)

    class Meta:
        model = ParentProfile
        fields = [
            "id",
            "auth_user_id",
            "phone",
            "occupation",
            "address",
            "city",
            "state",
            "postal_code",
            "status",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]

    def validate(self, attrs):
        request = self.context.get("request")
        if (
            request
            and request.user.role != "PARENT"
            and not attrs.get("auth_user_id")
            and not self.instance
        ):
            raise serializers.ValidationError(
                {"auth_user_id": "This field is required for administrators."}
            )
        return attrs


class StudentParentRelationshipSerializer(serializers.ModelSerializer):
    class Meta:
        model = StudentParentRelationship
        fields = [
            "id",
            "parent",
            "student_auth_user_id",
            "relationship_type",
            "is_primary",
            "status",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]

    def validate_parent(self, parent):
        request = self.context.get("request")
        if (
            request
            and request.user.role == "PARENT"
            and str(parent.auth_user_id) != str(request.user.pk)
        ):
            raise serializers.ValidationError(
                "You can only manage your own student relationships."
            )
        return parent
