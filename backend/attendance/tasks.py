import requests
from celery import shared_task
from django.core.mail import send_mail
from django.conf import settings

@shared_task
def send_attendance_alert(student_name, subject_name, date, parent_email, telegram_id=None):
    # 1. Send Email
    subject = f"Absence Alert: {student_name} - {subject_name}"
    message = f"Hello,\n\nYour child {student_name} was marked ABSENT today ({date}) in {subject_name}.\n\nRegards,\nSmart Attendance System"
    
    try:
        send_mail(
            subject,
            message,
            settings.EMAIL_HOST_USER,
            [parent_email],
            fail_silently=False,
        )
    except Exception as e:
        print(f"Failed to send email: {e}")

    # 2. Send Telegram Message
    if telegram_id:
        bot_token = settings.TELEGRAM_BOT_TOKEN
        if bot_token and bot_token != 'your-telegram-bot-token':
            url = f"https://api.telegram.org/bot{bot_token}/sendMessage"
            payload = {
                "chat_id": telegram_id,
                "text": f"🚨 *Absence Alert*\n\nStudent: {student_name}\nSubject: {subject_name}\nDate: {date}\n\nYour child was absent today.",
                "parse_mode": "Markdown"
            }
            try:
                requests.post(url, json=payload)
            except Exception as e:
                print(f"Failed to send telegram: {e}")
