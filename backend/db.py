import os
from datetime import date, datetime
from supabase import create_client, Client
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Initialize Supabase client
SUPABASE_URL = os.getenv('SUPABASE_URL')
SUPABASE_KEY = os.getenv('SUPABASE_KEY')

if not SUPABASE_URL or not SUPABASE_KEY:
    raise ValueError("Missing SUPABASE_URL or SUPABASE_KEY environment variables")

supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

def init_db():
    """
    Database initialization is done through Supabase SQL Editor.
    Run the schema.sql file in your Supabase project's SQL Editor.
    """
    print("⚠️  Please run schema.sql in your Supabase SQL Editor to initialize the database.")
    print("   Dashboard: https://app.supabase.com/project/_/sql")

# --- USER FUNCTIONS ---
import json

LOCAL_USERS_FILE = 'users.json'

def _load_local_users():
    if not os.path.exists(LOCAL_USERS_FILE):
        return []
    try:
        with open(LOCAL_USERS_FILE, 'r') as f:
            return json.load(f)
    except Exception as e:
        print(f"Error loading local users: {e}")
        return []

def _save_local_users(users):
    try:
        with open(LOCAL_USERS_FILE, 'w') as f:
            json.dump(users, f, indent=2)
        return True
    except Exception as e:
        print(f"Error saving local users: {e}")
        return False

def register_user(username, password_hash):
    """Registers a new user (Supabase -> Local Fallback)."""
    # 1. Try Supabase
    try:
        result = supabase.table('users').insert({
            'username': username,
            'password_hash': password_hash
        }).execute()
        return True
    except Exception as e:
        print(f"Supabase registration error (using fallback): {e}")

    # 2. Fallback to Local File
    print("WARNING: Using local file fallback for Registration")
    try:
        users = _load_local_users()
        
        # Check if username exists
        if any(u['username'] == username for u in users):
            print("Username already exists in local file")
            return False

        # Generate new ID
        new_id = 1
        if users:
            new_id = max([u.get('id', 0) for u in users]) + 1
        
        new_user = {
            'id': new_id,
            'username': username,
            'password_hash': password_hash,
            'created_at': date.today().isoformat()
        }
        
        users.append(new_user)
        return _save_local_users(users)
        
    except Exception as e:
        print(f"Local registration error: {e}")
        return False

def get_user_by_username(username):
    """Fetches user for authentication (Supabase -> Local Fallback)."""
    # 1. Try Supabase
    try:
        result = supabase.table('users')\
            .select('*')\
            .eq('username', username)\
            .execute()
        
        if result.data and len(result.data) > 0:
            return result.data[0]
            
    except Exception as e:
        print(f"Supabase fetch error (using fallback): {e}")
        
    # 2. Fallback to Local File
    print("WARNING: Using local file fallback for Login")
    try:
        users = _load_local_users()
        for user in users:
            if user['username'] == username:
                return user
        return None
    except Exception as e:
        print(f"Local fetch error: {e}")
        return None

# --- LOGGING FUNCTIONS ---

def add_daily_log(user_id, log_data):
    """
    Inserts or updates a daily log.
    log_data: dict containing mood, energy, symptoms (list), etc.
    """
    try:
        log_date = log_data.get('date', str(date.today()))
        
        # Prepare data for insert
        data = {
            'user_id': user_id,
            'log_date': log_date,
            'mood_level': log_data.get('mood'),
            'energy_level': log_data.get('energy'),
            'stress_level': log_data.get('stress'),
            'symptoms': log_data.get('symptoms', []),
            'cycle_day': log_data.get('cycle_day'),
            'phase': log_data.get('phase')
        }
        
        # Upsert: insert or update if exists
        result = supabase.table('daily_logs')\
            .upsert(data, on_conflict='user_id,log_date')\
            .execute()
        
        return True
    except Exception as e:
        print(f"Error adding log: {e}")
        return False

def get_user_logs(user_id, limit=30):
    """Fetches history for a specific user."""
    try:
        result = supabase.table('daily_logs')\
            .select('*')\
            .eq('user_id', user_id)\
            .order('log_date', desc=True)\
            .limit(limit)\
            .execute()
        
        return result.data if result.data else []
    except Exception as e:
        print(f"Error fetching logs: {e}")
        return []

# --- AI MEMORY FUNCTIONS ---

def save_memory(user_id, last_message, ai_response_summary, mood_context, stress_level):
    """
    Saves a summary of the conversation to the memory table.
    """
    try:
        data = {
            'user_id': user_id,
            'last_message': last_message,
            'ai_response_summary': ai_response_summary,
            'mood_context': mood_context,
            'stress_level': stress_level
        }
        
        result = supabase.table('ai_memory')\
            .insert(data)\
            .execute()
        
        return True
    except Exception as e:
        print(f"Error saving memory: {e}")
        return False

def get_last_memory(user_id):
    """
    Fetches the most recent memory context for the user.
    """
    try:
        result = supabase.table('ai_memory')\
            .select('*')\
            .eq('user_id', user_id)\
            .order('created_at', desc=True)\
            .limit(1)\
            .execute()
        
        if result.data and len(result.data) > 0:
            return result.data[0]
        return None
    except Exception as e:
        print(f"Error fetching memory: {e}")
        return None

# --- SELF-CARE PROGRESS FUNCTIONS ---

def get_user_progress(user_id):
    """Fetches self-care progress for a user."""
    try:
        result = supabase.table('self_care_progress')\
            .select('*')\
            .eq('user_id', user_id)\
            .execute()
        
        if result.data and len(result.data) > 0:
            return result.data[0]
        return None
    except Exception as e:
        print(f"Error fetching progress: {e}")
        return None

def update_user_progress(user_id, completed_tasks, streak_count, last_completed_date):
    """Updates or creates self-care progress for a user."""
    try:
        data = {
            'user_id': user_id,
            'completed_tasks': completed_tasks,  # JSON array of task IDs
            'streak_count': streak_count,
            'last_completed_date': last_completed_date,
            'total_tasks': 6,
            'updated_at': 'now()'
        }
        
        # Upsert: insert or update if exists
        result = supabase.table('self_care_progress')\
            .upsert(data, on_conflict='user_id')\
            .execute()
        
        return True
    except Exception as e:
        print(f"Error updating progress: {e}")
        return False

# --- CHAT MESSAGE FUNCTIONS ---

def save_chat_message(user_id, sender, message):
    """
    Saves an individual chat message to the database.
    sender: 'user' or 'bot'
    """
    try:
        data = {
            'user_id': user_id,
            'sender': sender,
            'message': message
        }
        
        result = supabase.table('chat_messages')\
            .insert(data)\
            .execute()
        
        return True
    except Exception as e:
        print(f"Error saving chat message: {e}")
        return False

def get_chat_history(user_id, limit=50):
    """
    Fetches chat message history for a specific user.
    Returns messages in chronological order (oldest first).
    """
    try:
        result = supabase.table('chat_messages')\
            .select('*')\
            .eq('user_id', user_id)\
            .order('created_at', desc=False)\
            .limit(limit)\
            .execute()
        
        return result.data if result.data else []
    except Exception as e:
        print(f"Error fetching chat history: {e}")
        return []



# --- BUDDY CHAT PERSISTENCE (SUPABASE AUTH) ---
import json

LOCAL_BUDDY_CHATS_FILE = 'buddy_chats.json'

def _load_local_buddy_chats():
    if not os.path.exists(LOCAL_BUDDY_CHATS_FILE):
        return []
    try:
        with open(LOCAL_BUDDY_CHATS_FILE, 'r') as f:
            return json.load(f)
    except Exception as e:
        print(f"Error loading local buddy chats: {e}")
        return []

def _save_local_buddy_chats(chats):
    try:
        with open(LOCAL_BUDDY_CHATS_FILE, 'w') as f:
            json.dump(chats, f, indent=2)
        return True
    except Exception as e:
        print(f"Error saving local buddy chats: {e}")
        return False

def save_buddy_chat(user_id, role, message):
    """
    Saves a chat message to the buddy_chats table (Supabase -> Local Fallback).
    """
    # 1. Try Supabase
    try:
        data = {
            'user_id': user_id,
            'role': role,
            'message': message
        }
        
        result = supabase.table('buddy_chats')\
            .insert(data)\
            .execute()
        
        return True
    except Exception as e:
        print(f"Supabase Error (using fallback): {e}")

    # 2. Fallback to Local File
    print("WARNING: Using local file fallback for Saving Chat")
    try:
        chats = _load_local_buddy_chats()
        
        # Add simple ID and timestamp
        new_id = 1
        if chats:
            new_id = max([c.get('id', 0) for c in chats]) + 1
            
        new_chat = {
            'id': new_id,
            'user_id': user_id,
            'role': role,
            'message': message,
            'created_at': datetime.now().isoformat()
        }
        
        chats.append(new_chat)
        return _save_local_buddy_chats(chats)
        
    except Exception as e:
        print(f"Local Fallback Error for Saving Chat: {e}")
        return False

def get_buddy_chat_history(user_id):
    """
    Fetches chat history for a specific user (Supabase -> Local Fallback).
    """
    # 1. Try Supabase
    try:
        result = supabase.table('buddy_chats')\
            .select('*')\
            .eq('user_id', user_id)\
            .order('created_at', desc=False)\
            .execute()
        
        return result.data if result.data else []
    except Exception as e:
        print(f"Supabase Error (using fallback): {e}")

    # 2. Fallback to Local File
    print("WARNING: Using local file fallback for Fetching History")
    try:
        chats = _load_local_buddy_chats()
        # Filter by user_id and sort by date ascending
        user_chats = [c for c in chats if str(c.get('user_id')) == str(user_id)]
        user_chats.sort(key=lambda x: x['created_at'])
        return user_chats
        
    except Exception as e:
        print(f"Local Fallback Error for Fetching History: {e}")
        return []

def clear_buddy_chat_history(user_id):
    """
    Deletes all chat history for a specific user (Supabase -> Local Fallback).
    """
    # 1. Try Supabase
    try:
        result = supabase.table('buddy_chats')\
            .delete()\
            .eq('user_id', user_id)\
            .execute()
        
        return True
    except Exception as e:
        print(f"Supabase Error (using fallback): {e}")

    # 2. Fallback to Local File
    print("WARNING: Using local file fallback for Clearing History")
    try:
        chats = _load_local_buddy_chats()
        # Keep chats that DO NOT match the user_id
        # Ensure we compare strings to handles UUIDs reliably
        new_chats = [c for c in chats if str(c.get('user_id')) != str(user_id)]
        
        if len(new_chats) < len(chats):
            _save_local_buddy_chats(new_chats)
            return True
        else:
             # Nothing to delete, but operation is "successful" or at least valid
            return True
            
    except Exception as e:
        print(f"Local Fallback Error for Clearing History: {e}")
        return False


# ═══════════════════════════════════════════════════════════════════════════
# COMMUNITY WALL FUNCTIONS (WITH LOCAL FALLBACK)
# ═══════════════════════════════════════════════════════════════════════════

import json
from datetime import datetime

LOCAL_POSTS_FILE = 'community_posts.json'

def _load_local_posts():
    """Helper to load posts from local JSON file."""
    if not os.path.exists(LOCAL_POSTS_FILE):
        return []
    try:
        with open(LOCAL_POSTS_FILE, 'r') as f:
            return json.load(f)
    except Exception as e:
        print(f"Error loading local posts: {e}")
        return []

def _save_local_posts(posts):
    """Helper to save posts to local JSON file."""
    try:
        with open(LOCAL_POSTS_FILE, 'w') as f:
            json.dump(posts, f, indent=2)
        return True
    except Exception as e:
        print(f"Error saving local posts: {e}")
        return False

def create_community_post(user_id, content, anonymous_name=None):
    """
    Creates a new community post (anonymously).
    Tries Supabase first, falls back to local JSON file.
    """
    post_data = {
        'user_id': user_id,
        'content': content,
        'anonymous_name': anonymous_name or f"Anonymous {user_id % 1000}",
        'reactions': {'hearts': 0, 'hugs': 0, 'strength': 0},
        'created_at': datetime.now().isoformat()
    }

    # 1. Try Supabase
    try:
        result = supabase.table('community_posts')\
            .insert(post_data)\
            .execute()
        
        if result.data and len(result.data) > 0:
            return result.data[0]
            
    except Exception as e:
        print(f"Supabase Error (using fallback): {e}")

    # 2. Fallback to Local File
    print("WARNING: Using local file fallback for Community Post")
    try:
        posts = _load_local_posts()
        
        # Generate a pseudo-ID using max ID + 1 or timestamp
        new_id = 1
        if posts:
            new_id = max([p.get('id', 0) for p in posts]) + 1
            
        post_data['id'] = new_id
        posts.insert(0, post_data) # Insert at beginning (newest first)
        
        _save_local_posts(posts)
        return post_data
        
    except Exception as e:
        print(f"Local Fallback Error: {e}")
        return None


def get_community_posts(limit=50, offset=0):
    """
    Fetches recent community posts.
    Tries Supabase first, falls back to local JSON file.
    """
    # 1. Try Supabase
    try:
        result = supabase.table('community_posts')\
            .select('id, user_id, content, anonymous_name, reactions, created_at')\
            .order('created_at', desc=True)\
            .range(offset, offset + limit - 1)\
            .execute()
        
        return result.data if result.data else []
        
    except Exception as e:
        print(f"Supabase Error (using fallback): {e}")

    # 2. Fallback to Local File
    print("WARNING: Using local file fallback for Fetching Posts")
    try:
        posts = _load_local_posts()
        # Sort by date descending
        posts.sort(key=lambda x: x['created_at'], reverse=True)
        # Apply pagination logic
        return posts[offset : offset + limit]
        
    except Exception as e:
        print(f"Local Fallback Error: {e}")
        return []


def add_reaction_to_post(post_id, reaction_type):
    """
    Adds a reaction to a community post.
    Tries Supabase first, falls back to local JSON file.
    """
    if reaction_type not in ['hearts', 'hugs', 'strength']:
        return False

    # 1. Try Supabase
    try:
        # Get current reactions
        result = supabase.table('community_posts')\
            .select('reactions')\
            .eq('id', post_id)\
            .execute()
        
        if result.data and len(result.data) > 0:
            current_reactions = result.data[0].get('reactions', {})
            current_reactions[reaction_type] = current_reactions.get(reaction_type, 0) + 1
            
            supabase.table('community_posts')\
                .update({'reactions': current_reactions})\
                .eq('id', post_id)\
                .execute()
            return True
            
    except Exception as e:
        print(f"Supabase Error (using fallback): {e}")

    # 2. Fallback to Local File
    print("WARNING: Using local file fallback for Reaction")
    try:
        posts = _load_local_posts()
        for post in posts:
            if post.get('id') == post_id:
                reactions = post.get('reactions', {})
                reactions[reaction_type] = reactions.get(reaction_type, 0) + 1
                post['reactions'] = reactions
                _save_local_posts(posts)
                return True
        return False
        
    except Exception as e:
        print(f"Local Fallback Error: {e}")
        return False


def report_community_post(post_id, user_id, reason, details=None):
    """
    Reports a community post.
    Tries Supabase first, falls back to local JSON file.
    """
    LOCAL_REPORTS_FILE = 'community_reports.json'
    
    report_data = {
        'post_id': post_id,
        'user_id': user_id,
        'reason': reason,
        'details': details,
        'created_at': datetime.now().isoformat()
    }

    # 1. Try Supabase
    try:
        result = supabase.table('community_post_reports')\
            .insert(report_data)\
            .execute()
            
        return True
    except Exception as e:
        print(f"Supabase Error (using fallback for report): {e}")

    # 2. Fallback to Local File
    print("WARNING: Using local file fallback for Report")
    try:
        reports = []
        if os.path.exists(LOCAL_REPORTS_FILE):
            with open(LOCAL_REPORTS_FILE, 'r') as f:
                reports = json.load(f)
        
        # Add pseudo-ID
        new_id = 1
        if reports:
            new_id = max([r.get('id', 0) for r in reports]) + 1
        
        report_data['id'] = new_id
        reports.append(report_data)
        
        with open(LOCAL_REPORTS_FILE, 'w') as f:
            json.dump(reports, f, indent=2)
            
        return True
        
    except Exception as e:
        print(f"Local Fallback Error for Report: {e}")
        return False


def delete_community_post(post_id, user_id):
    """
    Deletes a community post if the user owns it.
    Tries Supabase first, falls back to local JSON file.
    """
    LOCAL_POSTS_FILE = 'community_posts.json'
    
    # 1. Try Supabase
    try:
        # Check ownership first
        post_check = supabase.table('community_posts')\
            .select('user_id')\
            .eq('id', post_id)\
            .execute()
            
        if not post_check.data:
            # Post not found or empty table (if fallback active on incomplete DB)
            raise Exception("Post not found in Supabase")
            
        if int(post_check.data[0]['user_id']) != int(user_id):
            print(f"Delete denied: User {user_id} does not own Post {post_id}")
            return False

        # Delete
        supabase.table('community_posts')\
            .delete()\
            .eq('id', post_id)\
            .execute()
        return True
        
    except Exception as e:
        print(f"Supabase Error (using fallback for delete): {e}")

    # 2. Fallback to Local File
    print("WARNING: Using local file fallback for Delete")
    try:
        posts = _load_local_posts()
        
        # Check ownership and delete
        original_count = len(posts)
        # Filter out the post if ID matches AND user_id matches
        posts = [p for p in posts if not (p.get('id') == post_id and int(p.get('user_id', -1)) == int(user_id))]
        
        if len(posts) < original_count:
            _save_local_posts(posts)
            return True
        else:
            print(f"Delete failed: Post {post_id} not found or not owned by {user_id}")
            return False
            
    except Exception as e:
        print(f"Local Fallback Error for Delete: {e}")
        return False
