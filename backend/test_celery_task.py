import os
import django
import sys

# Set up Django environment
sys.path.append('d:/Project_Intership/Student_Attendance/backend')
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from attendance.tasks import send_attendance_alert

def trigger_test_task():
    print("Triggering send_attendance_alert task...")
    # Using .delay() to send it to the worker
    result = send_attendance_alert.delay(
        "Test Student",
        "Test Subject",
        "2026-03-31",
        "test@example.com",
        None
    )
    print(f"Task triggered with ID: {result.id}")
    print("\nNext steps:")
    print("1. Ensure your Celery worker is running with: celery -A core worker --pool=solo --loglevel=info")
    print("2. Check the Celery worker terminal for 'DEBUG' and 'ERROR' logs.")

if __name__ == "__main__":
    trigger_test_task()
