import requests
import json

TOKEN ="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJfaWQiOiI2M2FjMTQ2YmFjNDBmMzA3NzZjODY3ZWQiLCJpYXQiOjE3NjQ3MzY3MjEsImV4cCI6MTc2NDc3NjMyMX0.vGOnMsXWbt_QrJhAVZJcLuxJ-ny2OSdexJ3x8epv-IY"

headers = {
    "Authorization": f"Bearer {TOKEN}"
}

ENDPOINTS = [
    "https://do.meander.software:5000/api/employee/employeeAll?pageNo=1&pageSize=100",
    "https://do.meander.software:5000/api/student/getAll?pageNo=1&pageSize=20",
    "https://do.meander.software:5000/api/enrolments/enrolmentsgetByMode/6325cd99bc4b543c7a24298f?pageNo=1&pageSize=10&status=enrolled"
]

all_data = {}

for url in ENDPOINTS:   # ← FIXED HERE
    print("Fetching:", url)
    try:
        res = requests.get(url, headers=headers)
        print("Status:", res.status_code)
        all_data[url] = res.json()  # better than .text
    except Exception as e:
        print("❌ Error:", e)

with open("meander_dashboard_full_data.json", "w") as f:
    json.dump(all_data, f, indent=4)

print("🔥 Data saved!")
