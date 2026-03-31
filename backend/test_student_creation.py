import os
import django
import sys

# Set up Django environment
sys.path.append('d:/Project_Intership/Student_Attendance/backend')
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from attendance.models import User, StudentProfile
from django.db import transaction

def test_student_creation():
    payload = {
        "user": {
            "username": "test_student_unique",
            "password": "test_password123",
            "first_name": "Test",
            "last_name": "Student",
        },
        "roll_number": "T-101",
        "parent_name": "Parent Name",
        "parent_email": "parent@example.com",
        "parent_phone": "1234567890",
    }
    
    print("Attempting to create student with payload:", payload)
    
    try:
        with transaction.atomic():
            user_data = payload.get('user', {})
            username = user_data.get('username')
            password = user_data.get('password')
            first_name = user_data.get('first_name', '')
            last_name = user_data.get('last_name', '')
            
            # 1. Create User
            user = User.objects.create_user(
                username=username,
                password=password,
                first_name=first_name,
                last_name=last_name,
                role='student'
            )
            print(f"User created: {user.id}")
            
            # 2. Create Profile
            profile_data = {
                "roll_number": payload.get('roll_number'),
                "parent_name": payload.get('parent_name'),
                "parent_email": payload.get('parent_email'),
                "parent_phone": payload.get('parent_phone'),
            }
            
            profile = StudentProfile.objects.create(user=user, **profile_data)
            print(f"Profile created: {profile.id}")
            
    except Exception as e:
        import traceback
        print("\nERROR CAUGHT:")
        traceback.print_exc()

if __name__ == "__main__":
    test_student_creation()
