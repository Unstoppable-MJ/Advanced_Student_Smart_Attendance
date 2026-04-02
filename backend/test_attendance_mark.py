import requests

def test_mark_attendance():
    # Login as admin
    login_url = "http://127.0.0.1:8000/api/auth/login/"
    login_res = requests.post(login_url, json={"username": "admin", "password": "admin123"})
    token = login_res.json().get('access')
    headers = {"Authorization": f"Bearer {token}"}
    
    # Mark attendance
    url = "http://127.0.0.1:8000/api/attendance/mark/"
    payload = {
        "subject_id": 1,
        "date": "2026-04-02",
        "absent_students": [1] # Assuming student 1 exists
    }
    
    try:
        response = requests.post(url, json=payload, headers=headers)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.json()}")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    test_mark_attendance()
