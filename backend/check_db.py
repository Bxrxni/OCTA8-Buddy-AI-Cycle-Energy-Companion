
import os
from supabase import create_client, Client
from dotenv import load_dotenv
import hashlib

# Load environment variables
load_dotenv()

# Initialize Supabase client
SUPABASE_URL = os.getenv('SUPABASE_URL')
SUPABASE_KEY = os.getenv('SUPABASE_KEY')

print(f"Supabase URL: {SUPABASE_URL}")
# Do not print the key for security

if not SUPABASE_URL or not SUPABASE_KEY:
    print("Missing SUPABASE_URL or SUPABASE_KEY environment variables")
    exit(1)

try:
    supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)
    print("Supabase client initialized.")
except Exception as e:
    print(f"Failed to initialize Supabase client: {e}")
    exit(1)

def test_registration():
    username = "test_debug_user_123"
    password = "password123"
    password_hash = hashlib.sha256(password.encode()).hexdigest()
    
    print(f"Attempting to register user: {username}")
    
    try:
        # First check if user exists to clean up from previous runs
        existing = supabase.table('users').select('*').eq('username', username).execute()
        if existing.data:
            print(f"User {username} already exists. Deleting...")
            supabase.table('users').delete().eq('username', username).execute()
            print("Deleted existing test user.")

        result = supabase.table('users').insert({
            'username': username,
            'password_hash': password_hash
        }).execute()
        print("Registration successful!")
        print(f"Result data: {result.data}")
        return True
    except Exception as e:
        print(f"Error registering user: {type(e).__name__}: {e}")
        
        # Check if it's a specific postgrest error
        if hasattr(e, 'message'):
             print(f"Error Message: {e.message}")
        if hasattr(e, 'code'):
             print(f"Error Code: {e.code}")
        if hasattr(e, 'details'):
             print(f"Error Details: {e.details}")
             
        return False

if __name__ == "__main__":
    test_registration()
