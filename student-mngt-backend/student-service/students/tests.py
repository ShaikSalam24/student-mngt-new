from types import SimpleNamespace

from django.test import SimpleTestCase
from rest_framework.exceptions import PermissionDenied
from rest_framework.test import APIRequestFactory

from shared.authentication import AuthenticatedUser

from .serializers import AdmissionSerializer
from .views import AdmissionViewSet, CourseRegistrationViewSet, EnrollmentViewSet


class AdmissionPermissionTests(SimpleTestCase):
    def setUp(self):
        self.factory = APIRequestFactory()
        self.student = AuthenticatedUser({
            "user_id": "student-id",
            "role": "STUDENT",
            "status": "APPROVED",
        })

    def test_student_can_submit_but_cannot_edit_applications(self):
        submit_request = self.factory.post("/api/students/admissions/", {})
        submit_request.user = self.student
        submit_view = AdmissionViewSet()
        submit_view.action = "create"
        submit_view.check_permissions(submit_request)

        edit_request = self.factory.patch(
            "/api/students/admissions/application-id/",
            {"admission_status": "APPROVED"},
        )
        edit_request.user = self.student
        edit_view = AdmissionViewSet()
        edit_view.action = "partial_update"

        with self.assertRaises(PermissionDenied):
            edit_view.check_permissions(edit_request)

    def test_student_cannot_set_review_fields(self):
        request = SimpleNamespace(user=self.student)
        serializer = AdmissionSerializer(context={"request": request})

        for field_name in (
            "application_number",
            "application_date",
            "admission_status",
            "remarks",
        ):
            self.assertTrue(serializer.fields[field_name].read_only)

    def test_student_course_registration_is_limited_to_safe_actions(self):
        create_request = self.factory.post(
            "/api/students/course-registrations/",
            {"course": "course-id"},
        )
        create_request.user = self.student
        create_view = CourseRegistrationViewSet()
        create_view.action = "create"
        create_view.check_permissions(create_request)

        edit_request = self.factory.patch(
            "/api/students/course-registrations/registration-id/",
            {"status": "COMPLETED"},
        )
        edit_request.user = self.student
        edit_view = CourseRegistrationViewSet()
        edit_view.action = "partial_update"

        with self.assertRaises(PermissionDenied):
            edit_view.check_permissions(edit_request)

    def test_parent_can_only_read_course_registrations(self):
        parent = AuthenticatedUser({
            "user_id": "parent-id",
            "role": "PARENT",
            "status": "APPROVED",
        })
        list_request = self.factory.get("/api/students/course-registrations/")
        list_request.user = parent
        list_view = CourseRegistrationViewSet()
        list_view.action = "list"
        list_view.check_permissions(list_request)

        create_request = self.factory.post(
            "/api/students/course-registrations/",
            {"course": "course-id"},
        )
        create_request.user = parent
        create_request.authenticators = []
        create_request.successful_authenticator = object()
        create_view = CourseRegistrationViewSet()
        create_view.action = "create"

        with self.assertRaises(PermissionDenied):
            create_view.check_permissions(create_request)

    def test_students_cannot_change_program_enrollments(self):
        create_request = self.factory.post(
            "/api/students/enrollments/",
            {},
        )
        create_request.user = self.student
        create_view = EnrollmentViewSet()
        create_view.action = "create"

        with self.assertRaises(PermissionDenied):
            create_view.check_permissions(create_request)
