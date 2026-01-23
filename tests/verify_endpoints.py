import requests
import json

BASE_URL = "http://127.0.0.1:5000/api"

def test_export_pdf():
    print("\n[TEST] Testing PDF Export...")
    try:
        response = requests.get(f"{BASE_URL}/export/pdf?user_id=1")
        if response.status_code == 200:
            if response.headers.get('Content-Type') == 'application/pdf':
                print("[PASS] PDF Export successful (received PDF content).")
            else:
                print(f"[FAIL] Unexpected Content-Type: {response.headers.get('Content-Type')}")
        else:
            print(f"[FAIL] Export failed. Status: {response.status_code}. Response: {response.text}")
    except Exception as e:
        print(f"[ERROR] {e}")

def test_chat():
    print("\n[TEST] Testing AI Chat...")
    payload = {
        "user_id": 1,
        "message": "Hello Buddy, I have a headache.",
        "mood": "Sad",
        "stress": "High",
        "phase": "Menstrual"
    }
    try:
        response = requests.post(f"{BASE_URL}/chat", json=payload)
        if response.status_code == 200:
            data = response.json()
            if 'response' in data:
                print(f"[PASS] Chat successful. AI Response preview: {data['response'][:50]}...")
            else:
                print(f"[FAIL] Check response structure: {data}")
        else:
            print(f"[FAIL] Chat failed. Status: {response.status_code}. Response: {response.text}")
    except Exception as e:
        print(f"[ERROR] {e}")

if __name__ == "__main__":
    print("Starting Verification...")
    test_export_pdf()
    test_chat()
