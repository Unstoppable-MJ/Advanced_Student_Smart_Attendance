import requests
from celery import shared_task
from django.core.mail import send_mail
from django.conf import settings

@shared_task
def send_attendance_alert(student_name, subject_name, date, parent_email, telegram_id=None):
    print(f"DEBUG: Starting send_attendance_alert for {student_name}")
    # 1. Send Email
    subject = f"Absence Alert: {student_name} - {subject_name}"
    message = f"Hello,\n\nYour child {student_name} was marked ABSENT today ({date}) in {subject_name}.\n\nRegards,\nSmart Attendance System"
    
    print(f"DEBUG: Attempting to send email to {parent_email}")
    try:
        send_mail(
            subject,
            message,
            settings.EMAIL_HOST_USER,
            [parent_email],
            fail_silently=False,
        )
        print(f"DEBUG: Email sent successfully to {parent_email}")
    except Exception as e:
        print(f"ERROR: Failed to send email to {parent_email}: {e}")
        import traceback
        traceback.print_exc()

    # 2. Send Telegram Message
    if telegram_id:
        print(f"DEBUG: Attempting to send Telegram to {telegram_id}")
        bot_token = settings.TELEGRAM_BOT_TOKEN
        if bot_token and bot_token != 'your-telegram-bot-token':
            url = f"https://api.telegram.org/bot{bot_token}/sendMessage"
            payload = {
                "chat_id": telegram_id,
                "text": f"🚨 *Absence Alert*\n\nStudent: {student_name}\nSubject: {subject_name}\nDate: {date}\n\nYour child was absent today.",
                "parse_mode": "Markdown"
            }
            try:
                r = requests.post(url, json=payload)
                print(f"DEBUG: Telegram status: {r.status_code}, Response: {r.text}")
            except Exception as e:
                print(f"ERROR: Failed to send telegram: {e}")
        else:
            print("DEBUG: Telegram token not configured, skipping.")
