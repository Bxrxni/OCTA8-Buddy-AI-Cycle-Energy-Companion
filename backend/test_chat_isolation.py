
import requests
import json
import uuid

BASE_URL = "http://localhost:5000/api"

def test_chat_isolation():
    print("[INFO] Testing Chat Isolation...")
    
    # 1. Create two distinct user identities (UUIDs)
    user_a = str(uuid.uuid4())
    user_b = str(uuid.uuid4())
    
    print(f"[INFO] User A: {user_a}")
    print(f"[INFO] User B: {user_b}")
    
    # 2. User A sends a message
    msg_a = f"Message from User A: {user_a[:5]}"
    print(f"\n[ACTION] Sending message for User A: '{msg_a}'")
    
    resp_a = requests.post(f"{BASE_URL}/chat", json={
        "user_id": user_a,
        "message": msg_a,
        "mood": "Neutral",
        "stress": "Low", 
        "phase": "Follicular"
    })
    
    if resp_a.status_code == 200:
        print("   [PASS] Message sent successfully")
    else:
        print(f"   [FAIL] Send failed: {resp_a.text}")
        return

    # 3. User B sends a message
    msg_b = f"Message from User B: {user_b[:5]}"
    print(f"\n[ACTION] Sending message for User B: '{msg_b}'")
    
    resp_b = requests.post(f"{BASE_URL}/chat", json={
        "user_id": user_b,
        "message": msg_b
         # Defaults for context
    })
    
    if resp_b.status_code == 200:
        print("   [PASS] Message sent successfully")
    else:
        print(f"   [FAIL] Send failed: {resp_b.text}")

    # 4. Fetch History for User A
    print(f"\n[ACTION] Fetching history for User A...")
    hist_a = requests.get(f"{BASE_URL}/chat/history?user_id={user_a}").json()
    messages_a = [m['message'] for m in hist_a.get('messages', [])]
    
    # 5. Verify Isolation (User A sees A, not B)
    if msg_a in messages_a and msg_b not in messages_a:
         print("   [PASS] User A sees own message and NOT User B's")
    else:
         print(f"   [FAIL] Isolation broken for User A. \nFound: {messages_a}")

    # 6. Fetch History for User B
    print(f"\n[ACTION] Fetching history for User B...")
    hist_b = requests.get(f"{BASE_URL}/chat/history?user_id={user_b}").json()
    messages_b = [m['message'] for m in hist_b.get('messages', [])]

    # 7. Verify Isolation (User B sees B, not A)
    if msg_b in messages_b and msg_a not in messages_b:
         print("   [PASS] User B sees own message and NOT User A's")
    else:
         print(f"   [FAIL] Isolation broken for User B. \nFound: {messages_b}")

if __name__ == "__main__":
    try:
        test_chat_isolation()
    except Exception as e:
        print(f"[ERROR] Test failed with exception: {e}")
