from rest_framework import viewsets, permissions, status
from django.db import transaction
import traceback
from rest_framework.response import Response
from rest_framework.decorators import action
from django.utils import timezone
from django.db.models import Count, Q
from .models import User, StudentProfile, Subject, Attendance
from .serializers import UserSerializer, StudentProfileSerializer, SubjectSerializer, AttendanceSerializer
from .tasks import send_attendance_alert

class SubjectViewSet(viewsets.ModelViewSet):
    queryset = Subject.objects.all()
    serializer_class = SubjectSerializer
    
    def get_queryset(self):
        user = self.request.user
        if user.role == 'teacher':
            return Subject.objects.filter(teacher=user)
        return Subject.objects.all()

class AttendanceViewSet(viewsets.ModelViewSet):
    queryset = Attendance.objects.all()
    serializer_class = AttendanceSerializer
    
    def get_queryset(self):
        user = self.request.user
        if user.role == 'student':
            student = StudentProfile.objects.get(user=user)
            return Attendance.objects.filter(student=student)
        elif user.role == 'teacher':
            # Teachers can see attendance for their subjects
            return Attendance.objects.filter(subject__teacher=user)
        return Attendance.objects.all()

    @action(detail=False, methods=['post'], url_path='mark')
    def mark_attendance(self, request):
        """
        Expects:
        {
            "subject_id": 1,
            "date": "2026-03-31",
            "absent_students": [1, 2, 3]
        }
        """
        subject_id = request.data.get('subject_id')
        date = request.data.get('date', str(timezone.now().date()))
        absent_student_ids = request.data.get('absent_students', [])
        
        if not subject_id:
            return Response({"error": "Subject ID required"}, status=status.HTTP_400_BAD_REQUEST)
            
        try:
            subject = Subject.objects.get(id=subject_id)
        except Subject.DoesNotExist:
            return Response({"error": "Subject not found"}, status=status.HTTP_404_NOT_FOUND)
            
        students = StudentProfile.objects.all()
        if not students.exists():
            return Response({"error": "No students found in database"}, status=status.HTTP_400_BAD_REQUEST)

        attendance_records = []
        for student in students:
            is_absent = student.id in absent_student_ids
            status_val = 'absent' if is_absent else 'present'
            
            obj, created = Attendance.objects.update_or_create(
                student=student,
                subject=subject,
                date=date,
                defaults={'status': status_val}
            )
            attendance_records.append(AttendanceSerializer(obj).data)
            
            if is_absent:
                send_attendance_alert.delay(
                    student.user.get_full_name(),
                    subject.name,
                    str(date),
                    student.parent_email,
                    student.parent_telegram_id
                )

        return Response({
            "message": f"Attendance marked for {students.count()} students.",
            "records": attendance_records
        }, status=status.HTTP_201_CREATED)

class StudentViewSet(viewsets.ModelViewSet):
    queryset = StudentProfile.objects.all()
    serializer_class = StudentProfileSerializer

    @transaction.atomic
    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        if serializer.is_valid():
            self.perform_create(serializer)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class DashboardStatsViewSet(viewsets.ViewSet):
    permission_classes = [permissions.IsAuthenticated]
    
    def list(self, request):
        user = request.user
        if user.role == 'student':
            try:
                student = StudentProfile.objects.get(user=user)
            except StudentProfile.DoesNotExist:
                return Response({"error": "Student profile not found"}, status=status.HTTP_404_NOT_FOUND)
                
            total_days = Attendance.objects.filter(student=student).count()
            present_days = Attendance.objects.filter(student=student, status='present').count()
            
            stats = {
                "attendance_percentage": (present_days / total_days * 100) if total_days > 0 else 0,
                "total_days": total_days,
                "present_days": present_days,
                "absent_days": total_days - present_days,
                "subject_wise": Attendance.objects.filter(student=student).values('subject__name').annotate(
                    total=Count('id'),
                    present=Count('id', filter=Q(status='present'))
                )
            }
            return Response(stats)
            
        elif user.role == 'teacher' or user.is_superuser:
            total_students = StudentProfile.objects.count()
            today_attendance = Attendance.objects.filter(subject__teacher=user).values('status').annotate(count=Count('id'))
            
            stats = {
                "total_students": total_students,
                "today_summary": today_attendance,
            }
            return Response(stats)
            
        return Response({"error": f"Invalid role: {user.role}"}, status=status.HTTP_400_BAD_REQUEST)
