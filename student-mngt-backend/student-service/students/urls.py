from rest_framework.routers import DefaultRouter

from .views import (
    AcademicRecordViewSet,
    AdmissionViewSet,
    CourseViewSet,
    CourseRegistrationViewSet,
    DepartmentViewSet,
    EnrollmentViewSet,
    ProgramViewSet,
    StudentDocumentViewSet,
    StudentProfileViewSet,
)

router = DefaultRouter()
router.register("profiles", StudentProfileViewSet, basename="student-profile")
router.register("departments", DepartmentViewSet, basename="department")
router.register("programs", ProgramViewSet, basename="program")
router.register("courses", CourseViewSet, basename="course")
router.register(
    "course-registrations",
    CourseRegistrationViewSet,
    basename="course-registration",
)
router.register("admissions", AdmissionViewSet, basename="admission")
router.register("enrollments", EnrollmentViewSet, basename="enrollment")
router.register(
    "academic-records",
    AcademicRecordViewSet,
    basename="academic-record",
)
router.register("documents", StudentDocumentViewSet, basename="student-document")

urlpatterns = router.urls
