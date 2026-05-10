import requests

data = {
    "username": "otpuser2",
    "password": "password123",
    "role": "patient",
    "cin": "1234567812",
    "phone_number": "555-123412"
}
res = requests.post("http://localhost:8000/api/users/", json=data)
print("Registration Status:", res.status_code)
res_json = res.json()
print("Registration Data:", res_json)

otp = res_json.get('mock_otp')

if otp:
    verify_data = {
        "phone_number": "555-123412",
        "otp": otp
    }
    verify_res = requests.post("http://localhost:8000/api/users/verify_otp/", json=verify_data)
    print("Verify Status:", verify_res.status_code)
    print("Verify Data:", verify_res.json())
