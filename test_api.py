import requests

data = {
    "username": "newpatient",
    "password": "password123",
    "role": "patient",
    "cin": "12345678",
    "phone_number": "555-1234"
}
res = requests.post("http://localhost:8000/api/users/", json=data)
print("Create normal user status:", res.status_code)
print("Response:", res.text)
