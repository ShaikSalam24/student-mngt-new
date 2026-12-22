from django.test import SimpleTestCase
from rest_framework.exceptions import PermissionDenied
from rest_framework.test import APIRequestFactory

from shared.authentication import AuthenticatedUser

from .views import FeeViewSet


class FeePermissionTests(SimpleTestCase):
    def setUp(self):
        self.factory = APIRequestFactory()
        self.student = AuthenticatedUser({
            "user_id": "student-id",
            "role": "STUDENT",
            "status": "APPROVED",
        })

    def test_student_cannot_create_fee_records(self):
        request = self.factory.post("/api/operations/fees/", {})
        request.user = self.student
        view = FeeViewSet()
        view.action = "create"

        with self.assertRaises(PermissionDenied):
            view.check_permissions(request)

    def test_student_can_create_and_verify_payment_orders(self):
        for action in ("create_payment_order", "verify_payment"):
            request = self.factory.post(
                f"/api/operations/fees/fee-id/{action}/",
                {},
            )
            request.user = self.student
            view = FeeViewSet()
            view.action = action
            view.check_permissions(request)
