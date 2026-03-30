from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import SubjectViewSet, AttendanceViewSet, DashboardStatsViewSet, StudentViewSet

router = DefaultRouter()
router.register(r'subjects', SubjectViewSet)
router.register(r'attendance', AttendanceViewSet)
router.register(r'students', StudentViewSet)
# Dashboard stats is a viewset but we can also use custom path
# router.register(r'stats', DashboardStatsViewSet, basename='stats')

urlpatterns = [
    path('', include(router.urls)),
    path('stats/', DashboardStatsViewSet.as_view({'get': 'list'}), name='dashboard-stats'),
]
