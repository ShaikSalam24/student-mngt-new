import hmac
import hashlib

from django.conf import settings
from django.db.models import Avg, Count, Q, Sum
from django.utils import timezone
from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.views import APIView

from shared.permissions import (
    IsAdmin,
    IsAdminOrReadOnly,
    IsAdminOrStudentOrParent,
)

from .models import Attendance, Examination, Fee, Notification
from .serializers import (
    AttendanceSerializer,
    ExaminationSerializer,
    FeeSerializer,
    NotificationSerializer,
    RazorpayPaymentVerificationSerializer,
)
from .services import (
    EmailDeliveryError,
    create_razorpay_order,
    get_current_user,
    get_parent_student_ids,
    get_recipients,
    send_email,
)


class StudentOwnedViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAdminOrStudentOrParent]

    def get_queryset(self):
        queryset = super().get_queryset()
        if self.request.user.role == "STUDENT":
            return queryset.filter(
                student_auth_user_id=self.request.user.pk
            )
        if self.request.user.role == "PARENT":
            student_ids = get_parent_student_ids(self.request)
            return queryset.filter(
                student_auth_user_id__in=student_ids
            )
        return queryset

    def perform_create(self, serializer):
        if self.request.user.role == "STUDENT":
            serializer.save(student_auth_user_id=self.request.user.pk)
        else:
            serializer.save()

    def perform_update(self, serializer):
        if self.request.user.role == "STUDENT":
            serializer.save(student_auth_user_id=self.request.user.pk)
        else:
            serializer.save()


class AttendanceViewSet(StudentOwnedViewSet):
    queryset = Attendance.objects.all()
    serializer_class = AttendanceSerializer


class FeeViewSet(StudentOwnedViewSet):
    queryset = Fee.objects.all()
    serializer_class = FeeSerializer

    def check_permissions(self, request):
        super().check_permissions(request)
        if request.user.role == "STUDENT" and not (
            request.method in {"GET", "HEAD", "OPTIONS"}
            or (
                request.method == "POST"
                and self.action in {
                    "create_payment_order",
                    "verify_payment",
                }
            )
        ):
            raise PermissionDenied(
                "Students can view fees and pay them but cannot create or edit fee records."
            )

    @action(
        detail=True,
        methods=["post"],
        url_path="create-payment-order",
    )
    def create_payment_order(self, request, pk=None):
        fee = self.get_object()

        if fee.status == Fee.Status.PAID:
            raise ValidationError("This fee has already been paid.")

        try:
            order = create_razorpay_order(fee.amount, str(fee.id))
        except EmailDeliveryError as error:
            raise ValidationError(str(error)) from error

        fee.razorpay_order_id = order["id"]
        fee.save(update_fields=["razorpay_order_id", "updated_at"])

        return Response({
            "key_id": settings.RAZORPAY_KEY_ID,
            "order_id": order["id"],
            "amount": order["amount"],
            "currency": order["currency"],
            "fee_id": str(fee.id),
        })

    @action(
        detail=True,
        methods=["post"],
        url_path="verify-payment",
    )
    def verify_payment(self, request, pk=None):
        fee = self.get_object()
        serializer = RazorpayPaymentVerificationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        data = serializer.validated_data
        if data["razorpay_order_id"] != fee.razorpay_order_id:
            raise ValidationError("The Razorpay order does not match this fee.")

        expected_signature = hmac.new(
            settings.RAZORPAY_KEY_SECRET.encode("utf-8"),
            (
                f"{data['razorpay_order_id']}|"
                f"{data['razorpay_payment_id']}"
            ).encode("utf-8"),
            hashlib.sha256,
        ).hexdigest()

        if not hmac.compare_digest(
            expected_signature,
            data["razorpay_signature"],
        ):
            raise ValidationError("Razorpay payment signature verification failed.")

        fee.status = Fee.Status.PAID
        fee.paid_date = timezone.localdate()
        fee.transaction_reference = data["razorpay_payment_id"]
        fee.razorpay_payment_id = data["razorpay_payment_id"]
        fee.razorpay_signature = data["razorpay_signature"]
        fee.save()

        try:
            current_user = get_current_user(request)
            email = current_user.get("user", {}).get("email")
            if not email:
                raise EmailDeliveryError("The authenticated user has no email.")

            send_email(
                "UNIVERA fee payment receipt",
                (
                    f"Your payment of INR {fee.amount} for "
                    f"{fee.fee_type} was successful.\n"
                    f"Payment ID: {data['razorpay_payment_id']}"
                ),
                [email],
            )
            fee.payment_email_sent = True
            fee.payment_email_error = ""
        except EmailDeliveryError as error:
            fee.payment_email_error = str(error)
            fee.payment_email_sent = False

        fee.save(
            update_fields=[
                "payment_email_sent",
                "payment_email_error",
                "updated_at",
            ]
        )

        return Response(FeeSerializer(fee).data)


class ExaminationViewSet(StudentOwnedViewSet):
    queryset = Examination.objects.all()
    serializer_class = ExaminationSerializer


class NotificationViewSet(viewsets.ModelViewSet):
    queryset = Notification.objects.all()
    serializer_class = NotificationSerializer
    permission_classes = [IsAdminOrReadOnly]

    def get_queryset(self):
        queryset = super().get_queryset()
        if self.request.user.role in {"ADMIN", "SUPER_ADMIN"}:
            return queryset

        return queryset.filter(
            Q(recipient_auth_user_id=self.request.user.pk)
            | Q(audience="ALL")
            | Q(audience=self.request.user.role)
        )

    def perform_create(self, serializer):
        notification = serializer.save()
        send_email_requested = getattr(notification, "_send_email", False)

        if not send_email_requested:
            return

        try:
            recipients = get_recipients(
                self.request,
                role=notification.audience,
                user_id=notification.recipient_auth_user_id,
            )
            send_email(
                notification.title,
                notification.message,
                [recipient["email"] for recipient in recipients],
            )
            notification.email_sent = True
            notification.email_sent_at = timezone.now()
            notification.email_error = ""
        except EmailDeliveryError as error:
            notification.email_sent = False
            notification.email_error = str(error)

        notification.save(
            update_fields=[
                "email_sent",
                "email_sent_at",
                "email_error",
            ]
        )


class ReportAnalysisView(APIView):
    permission_classes = [IsAdmin]

    def get(self, request):
        attendance = Attendance.objects.aggregate(
            total=Count("id"),
            present=Count("id", filter=Q(status="PRESENT")),
            absent=Count("id", filter=Q(status="ABSENT")),
            late=Count("id", filter=Q(status="LATE")),
            excused=Count("id", filter=Q(status="EXCUSED")),
        )

        fees = Fee.objects.aggregate(
            total=Count("id"),
            paid=Count("id", filter=Q(status="PAID")),
            pending=Count("id", filter=Q(status="PENDING")),
            overdue=Count("id", filter=Q(status="OVERDUE")),
            paid_amount=Sum("amount", filter=Q(status="PAID")),
        )

        examinations = Examination.objects.aggregate(
            total=Count("id"),
            scheduled=Count("id", filter=Q(status="SCHEDULED")),
            completed=Count("id", filter=Q(status="COMPLETED")),
            cancelled=Count("id", filter=Q(status="CANCELLED")),
            average_marks=Avg(
                "obtained_marks",
                filter=Q(status="COMPLETED"),
            ),
        )

        notifications = Notification.objects.aggregate(
            total=Count("id"),
            unread=Count("id", filter=Q(is_read=False)),
            email_sent=Count("id", filter=Q(email_sent=True)),
        )

        attendance_total = attendance["total"] or 0
        attendance_present = attendance["present"] or 0

        return Response({
            "attendance": {
                **attendance,
                "attendance_rate": round(
                    (attendance_present / attendance_total * 100)
                    if attendance_total
                    else 0,
                    2,
                ),
            },
            "fees": {
                **fees,
                "paid_amount": str(fees["paid_amount"] or 0),
            },
            "examinations": {
                **examinations,
                "average_marks": str(
                    examinations["average_marks"] or 0
                ),
            },
            "notifications": notifications,
        })

