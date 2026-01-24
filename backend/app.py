from flask import Flask, send_file, request, jsonify
from flask_cors import CORS
from export_utils import generate_pdf_report, generate_docx_report
from db import get_user_by_username, register_user, save_memory, get_user_progress, update_user_progress, save_chat_message, get_chat_history, save_buddy_chat, get_buddy_chat_history, clear_buddy_chat_history, create_community_post, get_community_posts, add_reaction_to_post, report_community_post, delete_community_post
from ai_utils import construct_system_prompt
from content_moderator import moderate_content
import requests
import json
import hashlib
import google.generativeai as genai

# Configure Gemini API
import os
from dotenv import load_dotenv

load_dotenv()

# Configure Gemini API
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
genai.configure(api_key=GEMINI_API_KEY)

# Configure Ollama
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "mistral")
OLLAMA_URL = os.getenv("OLLAMA_URL", "http://localhost:11434/api/generate")

app = Flask(__name__)
# Enable CORS for all routes and origins (for Hackathon simplicity)
# In production, restrict to specific origins e.g. ["https://your-netlify-app.app"]
CORS(app)

# Mock User ID for demo purposes (In real app, get from session/token)
# For this implementation, we'll accept user_id as a query param or assume 1
def get_current_user_id():
    # In a real app, verify JWT here
    return 1 

@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({'status': 'ok', 'message': 'Backend is running'}), 200

@app.route('/api/auth/signup', methods=['POST'])
def signup():
    try:
        data = request.json
        username = data.get('username')
        password = data.get('password')
        name = data.get('name', '')
        
        if not username or not password:
            return jsonify({'error': 'Username and password are required'}), 400
        
        # Hash password
        password_hash = hashlib.sha256(password.encode()).hexdigest()
        
        # Register user
        success = register_user(username, password_hash)
        
        if not success:
            return jsonify({'error': 'Username already exists or registration failed'}), 400
        
        # Get user to return ID
        user = get_user_by_username(username)
        
        return jsonify({
            'message': 'Account created successfully',
            'user_id': user['id'],
            'username': username
        }), 201
        
    except Exception as e:
        print(f"Signup Error: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/auth/login', methods=['POST'])
def login():
    try:
        data = request.json
        username = data.get('username')
        password = data.get('password')
        
        if not username or not password:
            return jsonify({'error': 'Username and password are required'}), 400
        
        # Get user
        user = get_user_by_username(username)
        
        if not user:
            return jsonify({'error': 'Invalid username or password'}), 401
        
        # Hash password and compare
        password_hash = hashlib.sha256(password.encode()).hexdigest()
        
        if password_hash != user['password_hash']:
            return jsonify({'error': 'Invalid username or password'}), 401
        
        return jsonify({
            'message': 'Login successful',
            'user_id': user['id'],
            'username': username
        }), 200
        
    except Exception as e:
        print(f"Login Error: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/export/pdf', methods=['GET'])
def export_pdf():
    try:
        user_id = request.args.get('user_id', 1)
        username = "User" # Fetch real username in prod
        
        buffer = generate_pdf_report(user_id, username)
        
        return send_file(
            buffer,
            as_attachment=True,
            download_name=f'health_report_{user_id}.pdf',
            mimetype='application/pdf'
        )
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/export/doc', methods=['GET'])
def export_doc():
    try:
        user_id = request.args.get('user_id', 1)
        username = "User"
        
        buffer = generate_docx_report(user_id, username)
        
        return send_file(
            buffer,
            as_attachment=True,
            download_name=f'health_report_{user_id}.docx',
            mimetype='application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        )
    except Exception as e:
        return jsonify({'error': str(e)}), 500

        return jsonify({'error': str(e)}), 500

def generate_with_ollama(prompt):
    """
    Attempt to generate content using local Ollama instance.
    Returns None if Ollama is unavailable or fails.
    """
    try:
        print(f"Attempting Ollama with model: {OLLAMA_MODEL}...")
        response = requests.post(
            OLLAMA_URL,
            json={
                "model": OLLAMA_MODEL,
                "prompt": prompt,
                "stream": False
            },
            timeout=5  # Short timeout to fail fast and switch to Gemini
        )
        
        if response.status_code == 200:
            return response.json().get("response")
        else:
            print(f"Ollama Error: {response.status_code} - {response.text}")
            return None
            
    except Exception as e:
        print(f"Ollama Connection Failed: {e}")
        return None

def get_empathetic_fallback(mood, stress, phase, user_name=""):
    """Generate context-aware empathetic fallback when Gemini API is unavailable."""
    name_part = f"{user_name}, " if user_name else ""
    
    # Detect emotional state from context
    if mood in ["1", "2", "1/5", "2/5"] or "sad" in mood.lower() or "awful" in mood.lower():
        return f"I'm here with you, {name_part}💙 It's okay to not feel okay. Tell me what's on your mind."
    
    elif "high" in stress.lower() or stress in ["8", "9", "10", "8/10", "9/10", "10/10"]:
        return f"I hear you, {name_part}🌸 That sounds really overwhelming. Let's take this one step at a time together."
    
    elif phase.lower() in ["menstrual", "period"]:
        return f"I'm here for you during your period, {name_part}💜 Rest and self-care are so important right now. How can I support you?"
    
    elif phase.lower() == "follicular":
        return f"I'm here with you, {name_part}✨ This is a great time for new beginnings. What's on your mind?"
    
    elif phase.lower() == "ovulatory":
        return f"Hey {name_part}🌟 You're in your power phase! How can I help you make the most of it?"
    
    elif phase.lower() == "luteal":
        return f"I'm here for you, {name_part}🌙 I know this phase can be challenging. Let's talk through it together."
    
    else:
        return f"I'm here with you, {name_part}💙 I might not have all the answers right now, but I'm listening. What's on your mind?"

@app.route('/api/chat', methods=['POST'])
def chat():
    try:
        data = request.json
        data = request.json
        user_id = data.get('user_id')
        user_message = data.get('message', '')
        user_name = data.get('user_name', '')
        
        if not user_id:
             return jsonify({'error': 'User ID is required'}), 400
             
        # Convert user_id to string if needed, or keep as is depending on DB
        # The frontend sends UUIDs now, so we treat it as such.
        
        # Context from frontend
        mood = data.get('mood', 'Unknown')
        stress = data.get('stress', 'Unknown')
        phase = data.get('phase', 'Unknown')
        
        # ═══ AI GUARDIAN: Content Moderation ═══
        moderation_result, rejection_reason = moderate_content(user_message)
        
        if moderation_result == "REJECT":
            return jsonify({
                'error': 'Message not allowed',
                'reason': rejection_reason,
                'moderation': 'rejected'
            }), 400
        
        # Message approved - continue processing
        
        # NEW: Save user message to database immediately
        save_chat_message(user_id, 'user', user_message)
        save_buddy_chat(user_id, 'user', user_message)
        
        # 1. Build System Prompt
        system_prompt = construct_system_prompt(user_id, mood, stress, phase)
        full_prompt = f"{system_prompt}\n\nUser: {user_message}\n\nRespond as Buddy, the caring health companion:"
        
        # 2. Call AI (Priority: Ollama -> Gemini -> Fallback)
        ai_response_text = ""
        
        # A. Try Ollama (Local)
        ollama_response = generate_with_ollama(full_prompt)
        
        if ollama_response:
            print("Using Ollama Response")
            ai_response_text = ollama_response
            
        else:
            # B. Try Gemini (Cloud Fallback)
            print("Ollama failed, switching to Gemini...")
            try:
                # Use Google Gemini API
                model = genai.GenerativeModel('gemini-flash-latest')
                
                response = model.generate_content(full_prompt)
                ai_response_text = response.text
                print("Using Gemini Response")
                    
            except Exception as e:
                import traceback
                traceback.print_exc()
                print(f"Gemini API Error (using fallback): {e}")
                # C. Use empathetic fallback (Safety Net)
                print("Gemini failed, using Hardcoded Fallback")
                ai_response_text = get_empathetic_fallback(mood, stress, phase, user_name)

        # 3. Save Memory (existing)
        summary = ai_response_text[:200] + "..." if len(ai_response_text) > 200 else ai_response_text
        save_memory(user_id, user_message, summary, mood, stress)
        
        # NEW: Save bot response to database
        # Save to both legacy and new table for compatibility
        save_chat_message(user_id, 'bot', ai_response_text)
        save_buddy_chat(user_id, 'assistant', ai_response_text)
        
        return jsonify({'response': ai_response_text})

    except Exception as e:
        print(f"Chat Error: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/chat/history/legacy', methods=['GET'])
def get_history():
    """Get chat message history for a user."""
    try:
        user_id = request.args.get('user_id', 1, type=int)
        limit = request.args.get('limit', 50, type=int)
        
        history = get_chat_history(user_id, limit)
        
        return jsonify({
            'messages': history,
            'count': len(history)
        }), 200
        
    except Exception as e:
        print(f"Get History Error: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/user/progress', methods=['GET'])
def get_progress():
    """Get user's self-care progress."""
    try:
        user_id = request.args.get('user_id', 1, type=int)
        
        progress = get_user_progress(user_id)
        
        if not progress:
            # Return default for first-time users
            return jsonify({
                'user_id': user_id,
                'completed_tasks': [],
                'last_completed_date': None,
                'streak_count': 0,
                'total_tasks': 6
            }), 200
        
        return jsonify(progress), 200
        
    except Exception as e:
        print(f"Get Progress Error: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/user/progress', methods=['POST'])
def update_progress():
    """Update user's self-care progress with streak calculation."""
    try:
        data = request.json
        user_id = data.get('user_id', 1)
        completed_tasks = data.get('completed_tasks', [])
        
        from datetime import datetime, timedelta
        
        today = datetime.now().date()
        today_str = today.isoformat()
        
        # Get current progress
        current_progress = get_user_progress(user_id)
        
        if not current_progress:
            # First time user
            streak_count = 1 if len(completed_tasks) == 6 else 0
            last_date = today_str if len(completed_tasks) == 6 else None
        else:
            last_date = current_progress.get('last_completed_date')
            current_streak = current_progress.get('streak_count', 0)
            
            # Calculate streak
            if len(completed_tasks) == 6:  # All tasks completed today
                if last_date:
                    last_completed = datetime.fromisoformat(last_date).date()
                    
                    if last_completed == today:
                        # Already logged today, no change
                        streak_count = current_streak
                    elif last_completed == today - timedelta(days=1):
                        # Yesterday was completed, increment streak
                        streak_count = current_streak + 1
                    else:
                        # Gap in streak, reset to 1
                        streak_count = 1
                else:
                    # First completion
                    streak_count = 1
                
                last_date = today_str
            else:
                # Not all tasks completed, maintain current streak
                streak_count = current_streak
                last_date = last_date  # Keep previous date
        
        # Update database
        success = update_user_progress(user_id, completed_tasks, streak_count, last_date)
        
        if not success:
            return jsonify({'error': 'Failed to update progress'}), 500
        
        return jsonify({
            'user_id': user_id,
            'completed_tasks': completed_tasks,
            'last_completed_date': last_date,
            'streak_count': streak_count,
            'total_tasks': 6
        }), 200
        
    except Exception as e:
        print(f"Update Progress Error: {e}")
        return jsonify({'error': str(e)}), 500


# --- BUDDY CHAT API (SUPABASE AUTH) ---

@app.route('/api/chat/save', methods=['POST'])
def save_buddy_message():
    """Save a chat message (user or bot) for a specific user (UUID)."""
    try:
        data = request.json
        user_id = data.get('user_id') # UUID
        role = data.get('role')       # 'user' or 'assistant'
        message = data.get('message')
        
        if not user_id or not role or not message:
            return jsonify({'error': 'Missing required fields'}), 400
            
        success = save_buddy_chat(user_id, role, message)
        
        if success:
            return jsonify({'status': 'success'}), 201
        else:
            return jsonify({'error': 'Failed to save message'}), 500
            
    except Exception as e:
        print(f"Save Chat Error: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/chat/history', methods=['GET'])
def get_buddy_history():
    """Get chat history for a specific user (UUID)."""
    try:
        user_id = request.args.get('user_id') # UUID
        
        if not user_id:
            return jsonify({'error': 'User ID is required'}), 400
            
        history = get_buddy_chat_history(user_id)
        
        return jsonify({'messages': history}), 200
        
    except Exception as e:
        print(f"Get History Error: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/chat/clear', methods=['DELETE'])
def clear_buddy_history():
    """Clear all chat history for a specific user (UUID)."""
    try:
        user_id = request.args.get('user_id') # UUID
        
        if not user_id:
            return jsonify({'error': 'User ID is required'}), 400
            
        success = clear_buddy_chat_history(user_id)
        
        if success:
            return jsonify({'status': 'success', 'message': 'Chat history cleared'}), 200
        else:
            return jsonify({'error': 'Failed to clear history'}), 500
            
    except Exception as e:
        print(f"Clear History Error: {e}")
        return jsonify({'error': str(e)}), 500


# ═══════════════════════════════════════════════════════════════════════════
# AI GUARDIAN - Content Moderation Endpoint
# ═══════════════════════════════════════════════════════════════════════════

@app.route('/api/moderate', methods=['POST'])
def moderate_message():
    """
    Check if a message passes content moderation.
    This can be called by frontend to preview if message will be accepted.
    """
    try:
        data = request.json
        message = data.get('message', '')
        
        if not message:
            return jsonify({'error': 'Message is required'}), 400
        
        result, reason = moderate_content(message)
        
        if result == "APPROVE":
            return jsonify({
                'status': 'approved',
                'message': 'APPROVE'
            }), 200
        else:
            return jsonify({
                'status': 'rejected',
                'message': f'REJECT: {reason}',
                'reason': reason
            }), 200  # 200 status because the API worked, just content rejected
            
    except Exception as e:
        print(f"Moderation Error: {e}")
        return jsonify({'error': str(e)}), 500


# ═══════════════════════════════════════════════════════════════════════════
# DEBUG ENDPOINT
# ═══════════════════════════════════════════════════════════════════════════

@app.route('/api/debug/routes')
def debug_routes():
    """List all registered routes for debugging"""
    routes = []
    for rule in app.url_map.iter_rules():
        routes.append({
            'endpoint': rule.endpoint,
            'methods': list(rule.methods),
            'rule': str(rule)
        })
    return jsonify({'routes': routes, 'count': len(routes)})


# ═══════════════════════════════════════════════════════════════════════════
# COMMUNITY WALL ENDPOINTS
# ═══════════════════════════════════════════════════════════════════════════

@app.route('/api/community/posts', methods=['POST'])
def create_post():
    """
    Create a new community post (anonymous, with AI Guardian moderation).
    """
    try:
        data = request.json
        user_id = data.get('user_id', 1)
        content = data.get('content', '')
        anonymous_name = data.get('anonymous_name')
        
        if not content or content.strip() == '':
            return jsonify({'error': 'Content is required'}), 400
        
        # ═══ AI GUARDIAN: Content Moderation ═══
        moderation_result, rejection_reason = moderate_content(content)
        
        if moderation_result == "REJECT":
            return jsonify({
                'error': 'Post not allowed',
                'reason': rejection_reason,
                'moderation': 'rejected'
            }), 400
        
        # Content approved - create post
        post = create_community_post(user_id, content, anonymous_name)
        
        if post:
            return jsonify({
                'status': 'success',
                'post': post
            }), 201
        else:
            return jsonify({'error': 'Failed to create post'}), 500
            
    except Exception as e:
        print(f"Create Post Error: {e}")
        return jsonify({'error': str(e)}), 500


@app.route('/api/community/posts', methods=['GET'])
def get_posts():
    """
    Fetch community posts feed.
    """
    try:
        limit = request.args.get('limit', 50, type=int)
        offset = request.args.get('offset', 0, type=int)
        
        posts = get_community_posts(limit, offset)
        
        return jsonify({
            'posts': posts,
            'count': len(posts)
        }), 200
        
    except Exception as e:
        print(f"Get Posts Error: {e}")
        return jsonify({'error': str(e)}), 500


@app.route('/api/community/posts/<int:post_id>/react', methods=['POST'])
def react_to_post(post_id):
    """
    Add a reaction to a community post.
    """
    try:
        data = request.json
        reaction_type = data.get('reaction_type')
        
        if reaction_type not in ['hearts', 'hugs', 'strength']:
            return jsonify({'error': 'Invalid reaction type'}), 400
        
        success = add_reaction_to_post(post_id, reaction_type)
        
        if success:
            return jsonify({'status': 'success'}), 200
        else:
            return jsonify({'error': 'Failed to add reaction'}), 500
            
    except Exception as e:
        print(f"React to Post Error: {e}")
        return jsonify({'error': str(e)}), 500


@app.route('/api/community/posts/<int:post_id>/report', methods=['POST'])
def report_post(post_id):
    """
    Report a community post.
    """
    try:
        data = request.json
        user_id = data.get('user_id', 1)
        reason = data.get('reason')
        details = data.get('details')
        
        if not reason:
            return jsonify({'error': 'Reason is required'}), 400
        
        success = report_community_post(post_id, user_id, reason, details)
        
        if success:
            return jsonify({'status': 'success', 'message': 'Report submitted'}), 200
        else:
            return jsonify({'error': 'Failed to submit report'}), 500
            
    except Exception as e:
        print(f"Report Post Error: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/community/posts/<int:post_id>', methods=['DELETE'])
def delete_post(post_id):
    """
    Delete a community post (owner only).
    """
    try:
        user_id = request.args.get('user_id', type=int)
        
        if not user_id:
            return jsonify({'error': 'User ID is required'}), 400
        
        success = delete_community_post(post_id, user_id)
        
        if success:
            return jsonify({'status': 'success', 'message': 'Post deleted'}), 200
        else:
            return jsonify({'error': 'Failed to delete post (not found or not authorized)'}), 403
            
    except Exception as e:
        print(f"Delete Post Error: {e}")
        return jsonify({'error': str(e)}), 500


if __name__ == '__main__':
    app.run(debug=True, port=5000)

