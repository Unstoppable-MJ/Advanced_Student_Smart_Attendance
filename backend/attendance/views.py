from rest_framework import viewsets, permissions, status
from rest_framework.response import Response
from rest_framework.decorators import action
from django.utils import timezone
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

    @action(detail=False, methods=['post'], url_path='bulk-mark')
    def bulk_mark(self, request):
        """
        Expects:
        {
            "subject_id": 1,
            "date": "2026-03-31",
            "absent_student_ids": [1, 2, 3]
        }
        """
        subject_id = request.data.get('subject_id')
        date = request.data.get('date', str(timezone.now().date()))
        absent_student_ids = request.data.get('absent_student_ids', [])
        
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
                # Use delay() for Celery, but explain it needs worker running
                # For immediate testing, one could call it directly: 
                # send_attendance_alert(student.user.get_full_name(), ...)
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

    def create(self, request, *args, **kwargs):
        # Handle user creation first
        user_data = request.data.get('user', {})
        username = user_data.get('username')
        password = user_data.get('password')
        first_name = user_data.get('first_name')
        last_name = user_data.get('last_name')
        
        if not username or not password:
            return Response({"error": "Username and password required"}, status=status.HTTP_400_BAD_REQUEST)
            
        user = User.objects.create_user(
            username=username,
            password=password,
            first_name=first_name,
            last_name=last_name,
            role='student'
        )
        
        # Create profile
        profile_data = {
            "roll_number": request.data.get('roll_number'),
            "parent_name": request.data.get('parent_name'),
            "parent_email": request.data.get('parent_email'),
            "parent_phone": request.data.get('parent_phone'),
            "parent_telegram_id": request.data.get('parent_telegram_id'),
        }
        
        profile = StudentProfile.objects.create(user=user, **profile_data)
        return Response(StudentProfileSerializer(profile).data, status=status.HTTP_201_CREATED)

class DashboardStatsViewSet(viewsets.ViewSet):
    def list(self, request):
        user = request.user
        if user.role == 'student':
            student = StudentProfile.objects.get(user=user)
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
            
        elif user.role == 'teacher':
            total_students = StudentProfile.objects.count()
            today_attendance = Attendance.objects.filter(subject__teacher=user).values('status').annotate(count=Count('id'))
            
            stats = {
                "total_students": total_students,
                "today_summary": today_attendance,
            }
            return Response(stats)
            
        return Response({"error": "Invalid role"}, status=status.HTTP_400_BAD_MODULE)
