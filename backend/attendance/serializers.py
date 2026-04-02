from rest_framework import serializers, permissions
from .models import User, StudentProfile, Subject, Attendance
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from rest_framework_simplejwt.views import TokenObtainPairView

class MyTokenObtainPairSerializer(TokenObtainPairSerializer):
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)

        # Add custom claims
        token['role'] = user.role
        token['is_superuser'] = user.is_superuser
        token['username'] = user.username
        token['name'] = user.get_full_name()

        return token

class MyTokenObtainPairView(TokenObtainPairView):
    permission_classes = (permissions.AllowAny,)
    serializer_class = MyTokenObtainPairSerializer

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'first_name', 'last_name', 'role', 'phone_number', 'is_superuser')
        extra_kwargs = {
            'role': {'required': False},
            'email': {'required': False},
        }

class SubjectSerializer(serializers.ModelSerializer):
    teacher_name = serializers.CharField(source='teacher.get_full_name', read_only=True)
    
    class Meta:
        model = Subject
        fields = ('id', 'name', 'code', 'teacher', 'teacher_name')

class StudentProfileSerializer(serializers.ModelSerializer):
    user = UserSerializer()
    
    class Meta:
        model = StudentProfile
        fields = ('id', 'user', 'roll_number', 'parent_name', 'parent_email', 'parent_phone', 'parent_telegram_id')

    def create(self, validated_data):
        user_data = validated_data.pop('user')
        user = User.objects.create_user(**user_data, role='student')
        profile = StudentProfile.objects.create(user=user, **validated_data)
        return profile

class AttendanceSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source='student.user.get_full_name', read_only=True)
    subject_name = serializers.CharField(source='subject.name', read_only=True)
    
    class Meta:
        model = Attendance
        fields = ('id', 'student', 'student_name', 'subject', 'subject_name', 'date', 'status', 'marked_at')
