import mysql.connector
from mysql.connector import Error
import json
from datetime import date

# Database Configuration (Placeholder - User needs to fill these)
DB_CONFIG = {
    'host': 'localhost',
    'database': 'cycle_sync_db',
    'user': 'root',
    'password': 'password'
}

def get_connection():
    """Creates a database connection."""
    try:
        connection = mysql.connector.connect(**DB_CONFIG)
        return connection
    except Error as e:
        print(f"Error connecting to MySQL: {e}")
        return None

def init_db():
    """Initializes the database using schema.sql"""
    conn = get_connection()
    if conn and conn.is_connected():
        cursor = conn.cursor()
        with open('schema.sql', 'r') as f:
            schema = f.read()
            # Split commands by semicolon for execution
            commands = schema.split(';')
            for command in commands:
                if command.strip():
                    cursor.execute(command)
        conn.commit()
        cursor.close()
        conn.close()
        print("Database initialized successfully.")

# --- USER FUNCTIONS ---

def register_user(username, password_hash):
    """Registers a new user."""
    conn = get_connection()
    if not conn: return False
    
    try:
        cursor = conn.cursor()
        query = "INSERT INTO users (username, password_hash) VALUES (%s, %s)"
        cursor.execute(query, (username, password_hash))
        conn.commit()
        return True
    except Error as e:
        print(f"Error registering user: {e}")
        return False
    finally:
        if conn.is_connected(): conn.close()

def get_user_by_username(username):
    """Fetches user for authentication."""
    conn = get_connection()
    if not conn: return None
    
    try:
        cursor = conn.cursor(dictionary=True)
        query = "SELECT * FROM users WHERE username = %s"
        cursor.execute(query, (username,))
        return cursor.fetchone()
    finally:
        if conn.is_connected(): conn.close()

# --- LOGGING FUNCTIONS ---

def add_daily_log(user_id, log_data):
    """
    Inserts or updates a daily log.
    log_data: dict containing mood, energy, symptoms (list), etc.
    """
    conn = get_connection()
    if not conn: return False
    
    try:
        cursor = conn.cursor()
        
        # Prepare data
        log_date = log_data.get('date', date.today())
        symptoms_json = json.dumps(log_data.get('symptoms', []))
        
        query = """
            INSERT INTO daily_logs 
            (user_id, log_date, mood_level, energy_level, stress_level, symptoms, cycle_day, phase)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
            ON DUPLICATE KEY UPDATE
            mood_level=%s, energy_level=%s, stress_level=%s, symptoms=%s, cycle_day=%s, phase=%s
        """
        
        # Values tuple (User needs to ensure keys match)
        vals = (
            user_id, log_date, 
            log_data.get('mood'), log_data.get('energy'), log_data.get('stress'), symptoms_json, 
            log_data.get('cycle_day'), log_data.get('phase'),
            # Repeat for UPDATE
            log_data.get('mood'), log_data.get('energy'), log_data.get('stress'), symptoms_json, 
            log_data.get('cycle_day'), log_data.get('phase')
        )
        
        cursor.execute(query, vals)
        conn.commit()
        return True
    except Error as e:
        print(f"Error adding log: {e}")
        return False
    finally:
        if conn.is_connected(): conn.close()

def get_user_logs(user_id, limit=30):
    """Fetches history for a specific user."""
    conn = get_connection()
    if not conn: return []
    
    try:
        cursor = conn.cursor(dictionary=True)
        query = """
            SELECT * FROM daily_logs 
            WHERE user_id = %s 
            ORDER BY log_date DESC 
            LIMIT %s
        """
        cursor.execute(query, (user_id, limit))
        results = cursor.fetchall()
        
        # Parse JSON fields back to lists
        for row in results:
            if row['symptoms']:
                row['symptoms'] = json.loads(row['symptoms'])
                
        return results
    finally:
        if conn.is_connected(): conn.close()

# --- AI MEMORY FUNCTIONS ---

def save_memory(user_id, last_message, ai_response_summary, mood_context, stress_level):
    """
    Saves a summary of the conversation to the memory table.
    """
    conn = get_connection()
    if not conn: return False
    
    try:
        cursor = conn.cursor()
        query = """
            INSERT INTO ai_memory 
            (user_id, last_message, ai_response_summary, mood_context, stress_level)
            VALUES (%s, %s, %s, %s, %s)
        """
        vals = (user_id, last_message, ai_response_summary, mood_context, stress_level)
        cursor.execute(query, vals)
        conn.commit()
        return True
    except Error as e:
        print(f"Error saving memory: {e}")
        return False
    finally:
        if conn.is_connected(): conn.close()

def get_last_memory(user_id):
    """
    Fetches the most recent memory context for the user.
    """
    conn = get_connection()
    if not conn: return None
    
    try:
        cursor = conn.cursor(dictionary=True)
        query = """
            SELECT * FROM ai_memory 
            WHERE user_id = %s 
            ORDER BY created_at DESC 
            LIMIT 1
        """
        cursor.execute(query, (user_id,))
        return cursor.fetchone()
    finally:
        if conn.is_connected(): conn.close()
