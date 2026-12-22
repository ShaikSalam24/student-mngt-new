from rest_framework import serializers

from .models import Attendance, Examination, Fee, Notification


class StudentOwnedSerializer(serializers.ModelSerializer):
    student_auth_user_id = serializers.UUIDField(required=False)

    def validate(self, attrs):
        request = self.context.get("request")
        if (
            request
            and request.user.role != "STUDENT"
            and not attrs.get("student_auth_user_id")
            and not self.instance
        ):
            raise serializers.ValidationError(
                {
                    "student_auth_user_id":
                        "This field is required for administrators."
                }
            )
        return attrs


class AttendanceSerializer(StudentOwnedSerializer):
    class Meta:
        model = Attendance
        fields = [
            "id",
            "student_auth_user_id",
            "course_code",
            "attendance_date",
            "status",
            "remarks",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]


class FeeSerializer(StudentOwnedSerializer):
    class Meta:
        model = Fee
        fields = [
            "id",
            "student_auth_user_id",
            "course_code",
            "fee_type",
            "amount",
            "due_date",
            "paid_date",
            "status",
            "transaction_reference",
            "razorpay_order_id",
            "razorpay_payment_id",
            "payment_email_sent",
            "payment_email_error",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "razorpay_order_id",
            "razorpay_payment_id",
            "payment_email_sent",
            "payment_email_error",
            "created_at",
            "updated_at",
        ]


class ExaminationSerializer(StudentOwnedSerializer):
    class Meta:
        model = Examination
        fields = [
            "id",
            "student_auth_user_id",
            "course_code",
            "exam_name",
            "exam_date",
            "max_marks",
            "obtained_marks",
            "status",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]


class NotificationSerializer(serializers.ModelSerializer):
    send_email = serializers.BooleanField(required=False, default=False)

    class Meta:
        model = Notification
        fields = [
            "id",
            "recipient_auth_user_id",
            "audience",
            "title",
            "message",
            "is_read",
            "send_email",
            "email_sent",
            "email_sent_at",
            "email_error",
            "created_at",
        ]
        read_only_fields = [
            "id",
            "email_sent",
            "email_sent_at",
            "email_error",
            "created_at",
        ]

    def create(self, validated_data):
        send_email = validated_data.pop("send_email", False)
        instance = super().create(validated_data)
        instance._send_email = send_email
        return instance


class RazorpayPaymentVerificationSerializer(serializers.Serializer):
    razorpay_order_id = serializers.CharField()
    razorpay_payment_id = serializers.CharField()
    razorpay_signature = serializers.CharField()
