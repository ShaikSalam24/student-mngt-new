from rest_framework import serializers

from .models import Department, FacultyProfile, TeachingAssignment


class DepartmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Department
        fields = [
            "id",
            "name",
            "code",
            "description",
            "is_active",
            "created_at",
        ]
        read_only_fields = ["id", "created_at"]


class FacultyProfileSerializer(serializers.ModelSerializer):
    auth_user_id = serializers.UUIDField(required=False)

    class Meta:
        model = FacultyProfile
        fields = [
            "id",
            "auth_user_id",
            "employee_number",
            "department",
            "designation",
            "specialization",
            "phone",
            "office_location",
            "joining_date",
            "status",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]

    def validate(self, attrs):
        request = self.context.get("request")
        if (
            request
            and request.user.role != "FACULTY"
            and not attrs.get("auth_user_id")
            and not self.instance
        ):
            raise serializers.ValidationError(
                {"auth_user_id": "This field is required for administrators."}
            )
        return attrs


class TeachingAssignmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = TeachingAssignment
        fields = [
            "id",
            "faculty",
            "course_code",
            "course_name",
            "academic_year",
            "semester",
            "section",
            "schedule",
            "status",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]

    def validate_faculty(self, faculty):
        request = self.context.get("request")
        if (
            request
            and request.user.role == "FACULTY"
            and str(faculty.auth_user_id) != str(request.user.pk)
        ):
            raise serializers.ValidationError(
                "You can only manage your own teaching assignments."
            )
        return faculty
