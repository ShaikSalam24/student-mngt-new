from rest_framework.routers import DefaultRouter

from .views import (
    DepartmentViewSet,
    FacultyProfileViewSet,
    TeachingAssignmentViewSet,
)

router = DefaultRouter()
router.register("departments", DepartmentViewSet, basename="department")
router.register("profiles", FacultyProfileViewSet, basename="faculty-profile")
router.register(
    "assignments",
    TeachingAssignmentViewSet,
    basename="teaching-assignment",
)

urlpatterns = router.urls
