import requests
import uuid

def test_create_student(username, roll_number, expected_status=201):
    url = "http://127.0.0.1:8000/api/students/"
    # We need a token for this request
    login_url = "http://127.0.0.1:8000/api/auth/login/"
    login_res = requests.post(login_url, json={"username": "admin", "password": "admin123"})
    token = login_res.json().get('access')
    
    headers = {"Authorization": f"Bearer {token}"}
    
    payload = {
        "user": {
            "username": username,
            "password": "password123",
            "first_name": "Test",
            "last_name": "Student",
        },
        "roll_number": roll_number,
        "parent_name": "Parent Name",
        "parent_email": "parent@example.com",
        "parent_phone": "1234567890",
    }
    
    response = requests.post(url, json=payload, headers=headers)
    print(f"Testing with username={username}, roll_number={roll_number}")
    print(f"Status: {response.status_code}")
    print(f"Response: {response.json()}")
    return response.status_code == expected_status

if __name__ == "__main__":
    unique_id = str(uuid.uuid4())[:8]
    print("--- Test 1: Successful Creation ---")
    test_create_student(f"student_{unique_id}", f"R-{unique_id}")
    
    print("\n--- Test 2: Duplicate Username ---")
    test_create_student(f"student_{unique_id}", f"R-OTHER-{unique_id}", expected_status=400)
    
    print("\n--- Test 3: Duplicate Roll Number ---")
    test_create_student(f"student_OTHER_{unique_id}", f"R-{unique_id}", expected_status=400)
