import os
from supabase import create_client
from dotenv import load_dotenv

load_dotenv()

SUPABASE_URL = os.getenv('SUPABASE_URL')
SUPABASE_KEY = os.getenv('SUPABASE_KEY')

supabase = create_client(SUPABASE_URL, SUPABASE_KEY)

print("--- DIAGNOSTIC START ---")

# 1. Check if users exist
try:
    users = supabase.table('users').select('*').execute()
    print(f"Users found: {len(users.data)}")
    if len(users.data) > 0:
        print(f"First user ID: {users.data[0]['id']}")
    else:
        print("⚠️ NO USERS FOUND! Foreign key constraint will fail.")
except Exception as e:
    print(f"Error checking users: {e}")

# 2. Check if community_posts table exists by trying to select
try:
    posts = supabase.table('community_posts').select('count', count='exact').limit(1).execute()
    print("✅ Table 'community_posts' exists.")
except Exception as e:
    print(f"❌ Error accessing 'community_posts': {e}")
    # Likely table does not exist

# 3. Try to insert a test post
if len(users.data) > 0:
    test_user_id = users.data[0]['id']
    print(f"Attempting insert with User ID: {test_user_id}")
    try:
        data = {
            'user_id': test_user_id,
            'content': 'Diagnostic test post',
            'anonymous_name': 'Test Bot'
        }
        result = supabase.table('community_posts').insert(data).execute()
        print("✅ Insert successful!")
    except Exception as e:
        print(f"❌ Insert failed: {e}")
else:
    print("Skipping insert test because no user exists.")

print("--- DIAGNOSTIC END ---")
