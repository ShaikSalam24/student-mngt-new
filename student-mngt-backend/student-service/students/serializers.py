from rest_framework import serializers

from .models import (
    AcademicRecord,
    Admission,
    Course,
    CourseRegistration,
    Department,
    Enrollment,
    Program,
    StudentDocument,
    StudentProfile,
    course_registration_year,
)


class StudentProfileSerializer(serializers.ModelSerializer):
    auth_user_id = serializers.UUIDField(required=False)

    class Meta:
        model = StudentProfile
        fields = [
            "id",
            "auth_user_id",
            "admission_number",
            "date_of_birth",
            "gender",
            "phone",
            "alternate_phone",
            "address",
            "city",
            "state",
            "postal_code",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]

    def validate(self, attrs):
        request = self.context.get("request")
        if (
            request
            and request.user.role != "STUDENT"
            and not attrs.get("auth_user_id")
            and not self.instance
        ):
            raise serializers.ValidationError(
                {"auth_user_id": "This field is required for administrators."}
            )
        return attrs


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


class ProgramSerializer(serializers.ModelSerializer):
    class Meta:
        model = Program
        fields = [
            "id",
            "department",
            "name",
            "code",
            "degree_type",
            "duration_years",
            "is_active",
            "created_at",
        ]
        read_only_fields = ["id", "created_at"]


class CourseSerializer(serializers.ModelSerializer):
    class Meta:
        model = Course
        fields = [
            "id",
            "department",
            "name",
            "code",
            "description",
            "credits",
            "semester",
            "is_active",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]


class CourseRegistrationSerializer(serializers.ModelSerializer):
    student_auth_user_id = serializers.UUIDField(
        source="student.auth_user_id",
        read_only=True,
    )
    student_admission_number = serializers.CharField(
        source="student.admission_number",
        read_only=True,
    )
    course_code = serializers.CharField(source="course.code", read_only=True)
    course_name = serializers.CharField(source="course.name", read_only=True)
    department_name = serializers.CharField(
        source="course.department.name",
        read_only=True,
    )

    class Meta:
        model = CourseRegistration
        validators = []
        fields = [
            "id",
            "student",
            "student_auth_user_id",
            "student_admission_number",
            "course",
            "course_code",
            "course_name",
            "department_name",
            "academic_year",
            "semester",
            "status",
            "registered_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "registered_at",
            "updated_at",
        ]

    def get_fields(self):
        fields = super().get_fields()
        request = self.context.get("request")

        if request and request.user.role == "STUDENT":
            for field_name in (
                "student",
                "academic_year",
                "semester",
                "status",
            ):
                fields[field_name].read_only = True
                fields[field_name].required = False

        return fields

    def validate(self, attrs):
        course = attrs.get("course", getattr(self.instance, "course", None))
        request = self.context.get("request")
        creating = self.instance is None

        if creating and course and not course.is_active:
            raise serializers.ValidationError(
                {"course": "You can only register for active courses."}
            )

        student = attrs.get("student", getattr(self.instance, "student", None))
        if not student and request and request.user.role == "STUDENT":
            student = StudentProfile.objects.filter(
                auth_user_id=request.user.pk,
            ).first()

        if (
            creating
            and request
            and request.user.role == "STUDENT"
            and not student
        ):
            raise serializers.ValidationError(
                {
                    "course":
                        "Submit a program application and wait for admission approval before course registration."
                }
            )

        if creating and student and course:
            if not student.enrollments.filter(
                status=Enrollment.Status.ACTIVE,
            ).exists():
                raise serializers.ValidationError(
                    {
                        "course":
                            "An active program enrollment is required before course registration."
                    }
                )

            academic_year = attrs.get(
                "academic_year",
                course_registration_year(),
            )
            semester = attrs.get("semester", course.semester)
            if CourseRegistration.objects.filter(
                student=student,
                course=course,
                academic_year=academic_year,
                semester=semester,
            ).exists():
                raise serializers.ValidationError(
                    {"course": "You are already registered for this course this term."}
                )

        return attrs


class AdmissionSerializer(serializers.ModelSerializer):
    student = serializers.PrimaryKeyRelatedField(
        queryset=StudentProfile.objects.all(),
        required=False,
    )

    class Meta:
        model = Admission
        fields = [
            "id",
            "student",
            "program",
            "application_number",
            "application_date",
            "admission_status",
            "remarks",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "created_at",
            "updated_at",
        ]

    def get_fields(self):
        fields = super().get_fields()
        request = self.context.get("request")

        if request and request.user.role == "STUDENT":
            for field_name in (
                "application_number",
                "application_date",
                "admission_status",
                "remarks",
            ):
                fields[field_name].read_only = True

        return fields

    def validate(self, attrs):
        request = self.context.get("request")

        if (
            request
            and request.user.role != "STUDENT"
            and not attrs.get("student")
            and not self.instance
        ):
            raise serializers.ValidationError(
                {"student": "This field is required for administrators."}
            )

        program = attrs.get("program", getattr(self.instance, "program", None))
        program_changed = (
            self.instance is None
            or (
                "program" in attrs
                and attrs["program"].pk != self.instance.program_id
            )
        )
        if program and program_changed and not program.is_active:
            raise serializers.ValidationError(
                {"program": "Applications are only available for active programs."}
            )

        student = attrs.get("student", getattr(self.instance, "student", None))
        if (
            request
            and request.user.role == "STUDENT"
            and student
            and str(student.auth_user_id) != str(request.user.pk)
        ):
            raise serializers.ValidationError(
                {"student": "You can only apply for yourself."}
            )

        if (
            request
            and request.user.role == "STUDENT"
            and program
            and StudentProfile.objects.filter(
                auth_user_id=request.user.pk,
                admissions__program=program,
                admissions__admission_status__in=[
                    Admission.Status.SUBMITTED,
                    Admission.Status.UNDER_REVIEW,
                    Admission.Status.APPROVED,
                ],
            ).exists()
        ):
            raise serializers.ValidationError(
                {"program": "You already have an active application for this program."}
            )

        return attrs

    def validate_student(self, student):
        request = self.context.get("request")
        if (
            request
            and request.user.role == "STUDENT"
            and str(student.auth_user_id) != str(request.user.pk)
        ):
            raise serializers.ValidationError(
                "You can only manage your own student records."
            )
        return student


class EnrollmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Enrollment
        fields = [
            "id",
            "student",
            "program",
            "academic_year",
            "semester",
            "enrollment_date",
            "status",
            "created_at",
        ]
        read_only_fields = ["id", "created_at"]

    def validate_student(self, student):
        request = self.context.get("request")
        if (
            request
            and request.user.role == "STUDENT"
            and str(student.auth_user_id) != str(request.user.pk)
        ):
            raise serializers.ValidationError(
                "You can only manage your own enrollments."
            )
        return student


class AcademicRecordSerializer(serializers.ModelSerializer):
    class Meta:
        model = AcademicRecord
        fields = [
            "id",
            "student",
            "course_code",
            "course_name",
            "academic_year",
            "semester",
            "credits",
            "grade",
            "grade_points",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]

    def validate_student(self, student):
        request = self.context.get("request")
        if (
            request
            and request.user.role == "STUDENT"
            and str(student.auth_user_id) != str(request.user.pk)
        ):
            raise serializers.ValidationError(
                "You can only manage your own academic records."
            )
        return student


class StudentDocumentSerializer(serializers.ModelSerializer):
    class Meta:
        model = StudentDocument
        fields = [
            "id",
            "student",
            "document_type",
            "title",
            "file_url",
            "status",
            "notes",
            "uploaded_at",
            "updated_at",
        ]
        read_only_fields = ["id", "uploaded_at", "updated_at"]

    def validate_student(self, student):
        request = self.context.get("request")
        if (
            request
            and request.user.role == "STUDENT"
            and str(student.auth_user_id) != str(request.user.pk)
        ):
            raise serializers.ValidationError(
                "You can only manage your own documents."
            )
        return student
