from django.urls import path
from rest_framework.routers import DefaultRouter

from .views import (
    AttendanceViewSet,
    ExaminationViewSet,
    FeeViewSet,
    NotificationViewSet,
    ReportAnalysisView,
)

router = DefaultRouter()
router.register("attendance", AttendanceViewSet, basename="attendance")
router.register("fees", FeeViewSet, basename="fee")
router.register("examinations", ExaminationViewSet, basename="examination")
router.register("notifications", NotificationViewSet, basename="notification")

urlpatterns = [
    path("reports/analysis/", ReportAnalysisView.as_view()),
] + router.urls
