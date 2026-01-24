import requests
import json

url = "http://localhost:5000/api/chat"
payload = {
    "user_id": 1,
    "message": "I feel very stressed today",
    "user_name": "Riya",
    "mood": "Stressed",
    "stress": "High",
    "phase": "Luteal"
}

try:
    print(f"Sending request to {url}...")
    response = requests.post(url, json=payload)
    print(f"Status: {response.status_code}")
    print("Response JSON:")
    print(json.dumps(response.json(), indent=2))
except Exception as e:
    print(f"Request Error: {e}")
