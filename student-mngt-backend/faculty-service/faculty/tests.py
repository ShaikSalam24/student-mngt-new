from django.test import SimpleTestCase
from rest_framework.exceptions import PermissionDenied
from rest_framework.test import APIRequestFactory

from shared.authentication import AuthenticatedUser

from .views import TeachingAssignmentViewSet


class TeachingAssignmentPermissionTests(SimpleTestCase):
    def setUp(self):
        self.factory = APIRequestFactory()
        self.faculty = AuthenticatedUser({
            "user_id": "faculty-id",
            "role": "FACULTY",
            "status": "APPROVED",
        })

    def test_faculty_can_view_but_not_modify_assignments(self):
        get_request = self.factory.get("/api/faculty/assignments/")
        get_request.user = self.faculty
        TeachingAssignmentViewSet().check_permissions(get_request)

        post_request = self.factory.post("/api/faculty/assignments/", {})
        post_request.user = self.faculty
        with self.assertRaises(PermissionDenied):
            TeachingAssignmentViewSet().check_permissions(post_request)
