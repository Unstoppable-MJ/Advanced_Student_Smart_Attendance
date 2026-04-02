import requests

def test_login(username, password):
    url = "http://127.0.0.1:8000/api/auth/login/"
    data = {
        "username": username,
        "password": password
    }
    try:
        response = requests.post(url, json=data)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.json()}")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    print("Testing admin login...")
    test_login("admin", "admin123")  # Assuming password
    print("\nTesting student login...")
    test_login("student", "student123") # Assuming password
