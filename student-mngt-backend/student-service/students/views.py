import json
import uuid
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

from django.conf import settings
from django.db import IntegrityError, transaction
from django.utils import timezone
from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import APIException, PermissionDenied, ValidationError
from rest_framework.response import Response

from shared.permissions import (
    IsAdminOrReadOnly,
    IsAdminOrStudent,
    IsAdminOrStudentOrParent,
)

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
from .serializers import (
    AcademicRecordSerializer,
    AdmissionSerializer,
    CourseSerializer,
    CourseRegistrationSerializer,
    DepartmentSerializer,
    EnrollmentSerializer,
    ProgramSerializer,
    StudentDocumentSerializer,
    StudentProfileSerializer,
)


class ParentServiceUnavailable(APIException):
    status_code = 503
    default_detail = "Unable to verify linked students with the parent service."
    default_code = "parent_service_unavailable"


def get_parent_student_ids(request):
    parent_url = settings.PARENT_SERVICE_URL.rstrip("/")
    headers = {"Accept": "application/json"}
    authorization = request.META.get("HTTP_AUTHORIZATION")
    if authorization:
        headers["Authorization"] = authorization
    upstream_request = Request(
        f"{parent_url}/api/parents/relationships/",
        headers=headers,
    )

    try:
        with urlopen(upstream_request, timeout=10) as upstream:
            data = json.loads(upstream.read().decode("utf-8"))
    except (HTTPError, URLError, json.JSONDecodeError, UnicodeDecodeError) as error:
        raise ParentServiceUnavailable() from error

    if not isinstance(data, (list, dict)):
        raise ParentServiceUnavailable()
    relationships = data if isinstance(data, list) else data.get("results", [])
    return [
        relationship["student_auth_user_id"]
        for relationship in relationships
        if relationship.get("status") == "ACTIVE"
        and relationship.get("student_auth_user_id")
    ]


def student_scoped_queryset(queryset, request, relation="student"):
    if request.user.role == "STUDENT":
        lookup = f"{relation}__auth_user_id"
        return queryset.filter(**{lookup: request.user.pk})
    return queryset


class StudentProfileViewSet(viewsets.ModelViewSet):
    queryset = StudentProfile.objects.all()
    serializer_class = StudentProfileSerializer
    permission_classes = [IsAdminOrStudent]

    def get_queryset(self):
        queryset = super().get_queryset()
        if self.request.user.role == "STUDENT":
            return queryset.filter(auth_user_id=self.request.user.pk)
        return queryset

    def perform_create(self, serializer):
        if self.request.user.role == "STUDENT":
            serializer.save(auth_user_id=self.request.user.pk)
        else:
            serializer.save()

    def perform_update(self, serializer):
        if self.request.user.role == "STUDENT":
            serializer.save(auth_user_id=self.request.user.pk)
        else:
            serializer.save()


class DepartmentViewSet(viewsets.ModelViewSet):
    queryset = Department.objects.all()
    serializer_class = DepartmentSerializer
    permission_classes = [IsAdminOrReadOnly]


class ProgramViewSet(viewsets.ModelViewSet):
    queryset = Program.objects.all()
    serializer_class = ProgramSerializer
    permission_classes = [IsAdminOrReadOnly]

    def get_queryset(self):
        queryset = super().get_queryset()
        if self.request.user.role == "STUDENT":
            return queryset.filter(is_active=True)
        return queryset


class CourseViewSet(viewsets.ModelViewSet):
    queryset = Course.objects.select_related("department")
    serializer_class = CourseSerializer
    permission_classes = [IsAdminOrReadOnly]

    def get_queryset(self):
        queryset = super().get_queryset()
        if self.request.user.role in {"STUDENT", "PARENT"}:
            return queryset.filter(is_active=True)
        active_filter = self.request.query_params.get("is_active")
        if active_filter in {"true", "false"}:
            return queryset.filter(is_active=active_filter == "true")
        return queryset


class CourseRegistrationViewSet(viewsets.ModelViewSet):
    queryset = CourseRegistration.objects.select_related(
        "student",
        "course",
        "course__department",
    )
    serializer_class = CourseRegistrationSerializer
    permission_classes = [IsAdminOrStudentOrParent]

    def get_queryset(self):
        queryset = super().get_queryset()
        if self.request.user.role == "STUDENT":
            queryset = queryset.filter(
                student__auth_user_id=self.request.user.pk,
            )
        elif self.request.user.role == "PARENT":
            student_ids = get_parent_student_ids(self.request)
            queryset = queryset.filter(
                student__auth_user_id__in=student_ids,
            )

        course_code = self.request.query_params.get("course_code")
        if course_code:
            queryset = queryset.filter(course__code=course_code)
        return queryset

    def check_permissions(self, request):
        super().check_permissions(request)
        action_name = getattr(self, "action", None)
        if request.user.role == "STUDENT" and action_name not in {
            "list",
            "retrieve",
            "create",
            "drop",
        }:
            raise PermissionDenied(
                "Students can view, register, or drop their own courses."
            )
        if request.user.role == "PARENT" and action_name not in {
            "list",
            "retrieve",
        }:
            raise PermissionDenied(
                "Parents can view linked students' course registrations only."
            )

    def perform_create(self, serializer):
        if self.request.user.role != "STUDENT":
            try:
                with transaction.atomic():
                    serializer.save()
            except IntegrityError as error:
                raise ValidationError(
                    {"course": "This student is already registered for this course this term."}
                ) from error
            return

        try:
            student = StudentProfile.objects.get(
                auth_user_id=self.request.user.pk,
            )
        except StudentProfile.DoesNotExist as error:
            raise ValidationError(
                {"student": "Submit a program application before course registration."}
            ) from error

        course = serializer.validated_data["course"]
        try:
            with transaction.atomic():
                serializer.save(
                    student=student,
                    academic_year=course_registration_year(),
                    semester=course.semester,
                    status=CourseRegistration.Status.ACTIVE,
                )
        except IntegrityError as error:
            raise ValidationError(
                {"course": "This course is already registered for this term."}
            ) from error

    @action(detail=True, methods=["post"])
    def drop(self, request, pk=None):
        registration = self.get_object()
        if registration.status != CourseRegistration.Status.ACTIVE:
            raise ValidationError(
                {"status": "Only active course registrations can be dropped."}
            )

        registration.status = CourseRegistration.Status.DROPPED
        registration.save(update_fields=["status", "updated_at"])
        return Response(self.get_serializer(registration).data)


class AdmissionViewSet(viewsets.ModelViewSet):
    queryset = Admission.objects.select_related("student", "program")
    serializer_class = AdmissionSerializer
    permission_classes = [IsAdminOrStudent]

    def get_queryset(self):
        queryset = super().get_queryset()
        if self.request.user.role == "STUDENT":
            return queryset.filter(student__auth_user_id=self.request.user.pk)
        return queryset

    def check_permissions(self, request):
        super().check_permissions(request)
        if (
            request.user.role == "STUDENT"
            and request.method not in {"GET", "HEAD", "OPTIONS", "POST"}
        ):
            raise PermissionDenied(
                "Students can submit and view applications but cannot change them."
            )

    def perform_create(self, serializer):
        if self.request.user.role != "STUDENT":
            serializer.save()
            return

        student, _ = StudentProfile.objects.get_or_create(
            auth_user_id=self.request.user.pk,
        )

        serializer.save(
            student=student,
            application_number=f"ADM-{uuid.uuid4().hex[:12].upper()}",
            admission_status=Admission.Status.SUBMITTED,
            remarks="",
        )

    def perform_update(self, serializer):
        with transaction.atomic():
            admission = serializer.save()
            if admission.admission_status != Admission.Status.APPROVED:
                return

            academic_year = course_registration_year()
            if not admission.student.admission_number:
                admission.student.admission_number = (
                    f"STU-{timezone.localdate().year}-"
                    f"{admission.student.auth_user_id.hex[:8].upper()}"
                )
                admission.student.save(
                    update_fields=["admission_number", "updated_at"],
                )

            Enrollment.objects.get_or_create(
                student=admission.student,
                academic_year=academic_year,
                semester=1,
                defaults={
                    "program": admission.program,
                    "enrollment_date": timezone.localdate(),
                    "status": Enrollment.Status.ACTIVE,
                },
            )


class EnrollmentViewSet(viewsets.ModelViewSet):
    queryset = Enrollment.objects.select_related("student", "program")
    serializer_class = EnrollmentSerializer
    permission_classes = [IsAdminOrStudent]

    def get_queryset(self):
        return student_scoped_queryset(
            super().get_queryset(),
            self.request,
        )

    def check_permissions(self, request):
        super().check_permissions(request)
        if (
            request.user.role == "STUDENT"
            and getattr(self, "action", None) not in {"list", "retrieve"}
        ):
            raise PermissionDenied(
                "Program enrollments are managed by admissions administrators."
            )

    def perform_update(self, serializer):
        if self.request.user.role == "STUDENT":
            raise PermissionDenied(
                "Program enrollments are managed by admissions administrators."
            )
        serializer.save()


class AcademicRecordViewSet(viewsets.ModelViewSet):
    queryset = AcademicRecord.objects.select_related("student")
    serializer_class = AcademicRecordSerializer
    permission_classes = [IsAdminOrStudent]

    def get_queryset(self):
        return student_scoped_queryset(
            super().get_queryset(),
            self.request,
        )


class StudentDocumentViewSet(viewsets.ModelViewSet):
    queryset = StudentDocument.objects.select_related("student")
    serializer_class = StudentDocumentSerializer
    permission_classes = [IsAdminOrStudent]

    def get_queryset(self):
        return student_scoped_queryset(
            super().get_queryset(),
            self.request,
        )
