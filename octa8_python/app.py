from flask import Flask, send_file, request, jsonify
from flask_cors import CORS
from export_utils import generate_pdf_report, generate_docx_report
from db import get_user_by_username, save_memory
from ai_utils import construct_system_prompt
import requests
import json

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

@app.route('/api/chat', methods=['POST'])
def chat():
    try:
        data = request.json
        user_id = data.get('user_id', 1)
        user_message = data.get('message', '')
        
        # Context from frontend
        mood = data.get('mood', 'Unknown')
        stress = data.get('stress', 'Unknown')
        phase = data.get('phase', 'Unknown')
        
        # 1. Build System Prompt
        system_prompt = construct_system_prompt(user_id, mood, stress, phase)
        
        # 2. Call AI (Ollama Local)
        ai_response_text = ""
        try:
            # Try connecting to local Ollama instance
            # Model 'mistral' is a good default, assuming user pulled it. 
            # If not, this might fail, so we catch it.
            ollama_url = "http://localhost:11434/api/generate"
            payload = {
                "model": "mistral",
                "prompt": f"System: {system_prompt}\nUser: {user_message}\nAssistant:",
                "stream": False
            }
            resp = requests.post(ollama_url, json=payload, timeout=5)
            if resp.status_code == 200:
                ai_response_text = resp.json().get('response', '')
            else:
                raise Exception(f"Ollama returned {resp.status_code}")
                
        except Exception as e:
            print(f"AI Service Error (using fallback): {e}")
            # Fallback logic if Ollama isn't running
            ai_response_text = (
                f"I'm currently running in offline mode, but I hear you. "
                f"You mentioned feeling {mood} during your {phase} phase. "
                "I'm here to support you. (Please ensure Ollama is running for full AI features)"
            )

        # 3. Save Memory
        # We summarize the response for efficiency, or just save the first 200 chars if no summarizer
        summary = ai_response_text[:200] + "..." if len(ai_response_text) > 200 else ai_response_text
        save_memory(user_id, user_message, summary, mood, stress)
        
        return jsonify({'response': ai_response_text})

    except Exception as e:
        print(f"Chat Error: {e}")
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)
