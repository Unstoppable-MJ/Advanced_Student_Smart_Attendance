import os
import django
import sys

# Set up Django environment
sys.path.append('d:/Project_Intership/Student_Attendance/backend')
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from attendance.models import User

def reset_admin():
    username = "admin"
    password = "admin123"
    
    try:
        user = User.objects.get(username=username)
        user.set_password(password)
        user.role = 'teacher'  # Ensure admin is a teacher
        user.is_active = True
        user.save()
        print(f"Successfully reset password for user: {username}")
    except User.DoesNotExist:
        # Create as superuser if doesn't exist
        user = User.objects.create_superuser(
            username=username,
            email="admin@example.com",
            password=password,
            role='teacher'
        )
        print(f"Created new superuser: {username} with password: {password}")

if __name__ == "__main__":
    reset_admin()
