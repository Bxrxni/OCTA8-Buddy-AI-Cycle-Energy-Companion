
from db import register_user, get_user_by_username
import hashlib
import time

def test_local_auth():
    username = f"local_test_{int(time.time())}"
    password = "password123"
    password_hash = hashlib.sha256(password.encode()).hexdigest()
    
    print(f"Testing registration for {username}...")
    success = register_user(username, password_hash)
    
    if success:
        print("Registration SUCCESS!")
    else:
        print("Registration FAILED!")
        exit(1)
        
    print(f"Testing login for {username}...")
    user = get_user_by_username(username)
    
    if user:
        print(f"Login SUCCESS! User ID: {user['id']}")
        print(f"User Data: {user}")
    else:
        print("Login FAILED! User not found.")
        exit(1)

if __name__ == "__main__":
    test_local_auth()
