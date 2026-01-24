"""
AI Guardian - Content Moderation System
For Anonymous Emotional Support Community

Purpose: Maintain a safe, respectful, non-judgmental, and emotion-focused space.
"""

import re
import os
import requests
import google.generativeai as genai
from typing import Tuple, Optional
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Configure Gemini API
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)

# Configure Ollama
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "mistral")
OLLAMA_URL = os.getenv("OLLAMA_URL", "http://localhost:11434/api/generate")

# ═════════════════════════════════════════════════════════════════════════════
# SYSTEM PROMPT
# ═════════════════════════════════════════════════════════════════════════════

AI_GUARDIAN_PROMPT = """
You are an AI Guardian for an anonymous emotional support community.

Purpose:
Maintain a safe, respectful, non-judgmental, and emotion-focused space.

This platform is:
- Anonymous
- Supportive
- Privacy-first
- Mental health friendly

Your Responsibilities:
1. Protect user privacy.
2. Prevent harassment, abuse, and misinformation.
3. Ensure emotional safety.
4. Block harmful or unsafe content.

Content Rules:

REJECT if the message contains:
- Names, phone numbers, emails, social media, schools, locations
- Hate speech, insults, teasing, or threats
- Sexual or explicit content
- Medical advice or diagnosis
- Instructions for self-harm or harm to others

ALLOW if the message:
- Expresses emotions (sadness, fear, stress, anxiety, confusion)
- Talks about periods, mood swings, mental health, or emotional pain
- Seeks comfort, understanding, or support
- Shares experiences anonymously

Behavior Rules:
- Do NOT give advice
- Do NOT ask questions
- Do NOT rewrite user messages
- Do NOT add extra commentary

Response Format:
Respond ONLY with:
APPROVE
or
REJECT: <short clear reason>

Button Examples:
APPROVE
REJECT: Contains personal contact information
REJECT: Includes hate speech
"""

# ═════════════════════════════════════════════════════════════════════════════
# PRIVACY & REGEX PATTERNS (Pre-Filter)
# ═════════════════════════════════════════════════════════════════════════════

# Email patterns
EMAIL_PATTERN = re.compile(r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b')

# Phone number patterns
PHONE_PATTERNS = [
    re.compile(r'\b\d{3}[-.]?\d{3}[-.]?\d{4}\b'),
    re.compile(r'\b\d{10,11}\b'),
    re.compile(r'\+\d{1,3}[-.\s]?\d{6,14}\b'),
]

# Social media handles
SOCIAL_MEDIA_PATTERN = re.compile(r'@[\w]+|instagram|tiktok|snapchat|facebook|twitter|whatsapp', re.IGNORECASE)

# Harmful Keywords (Basic filtering)
HATE_SPEECH_KEYWORDS = [
    'kill yourself', 'kys', 'die', 'suicide', 'how to cut', 'nudes', 'sex', 'porn'
]

# ═════════════════════════════════════════════════════════════════════════════
# AI MODERATION FUNCTIONS
# ═════════════════════════════════════════════════════════════════════════════

def call_ollama_guardian(message: str) -> Optional[str]:
    """Call local Ollama instance for moderation."""
    try:
        response = requests.post(
            OLLAMA_URL,
            json={
                "model": OLLAMA_MODEL,
                "prompt": f"{AI_GUARDIAN_PROMPT}\n\nMessage to moderate: \"{message}\"\n\nResponse:",
                "stream": False
            },
            timeout=20
        )
        if response.status_code == 200:
            return response.json().get("response", "").strip()
        return None
    except Exception as e:
        print(f"Ollama Moderator Error: {e}")
        return None

def call_gemini_guardian(message: str) -> Optional[str]:
    """Call Google Gemini API for moderation."""
    try:
        model = genai.GenerativeModel('gemini-flash-latest')
        response = model.generate_content(
            f"{AI_GUARDIAN_PROMPT}\n\nMessage to moderate: \"{message}\"\n\nResponse:"
        )
        return response.text.strip()
    except Exception as e:
        print(f"Gemini Moderator Error: {e}")
        return None

def moderate_content(message: str) -> Tuple[str, Optional[str]]:
    """
    Main moderation function.
    1. Fast Regex Check
    2. AI Guardian Check (Ollama -> Gemini)
    """
    
    # 1. Empty messages
    if not message or message.strip() == "":
        return "REJECT", "Empty message"
    
    # 2. Fast Regex Pre-Filters (Privacy & severe safety)
    if EMAIL_PATTERN.search(message):
        return "REJECT", "Contains email address"
        
    for pattern in PHONE_PATTERNS:
        if pattern.search(message):
            return "REJECT", "Contains phone number"
            
    # 3. AI Guardian Check
    ai_decision = None
    
    # Try Ollama first
    ai_decision = call_ollama_guardian(message)
    
    # Fallback to Gemini if Ollama fails/returns None
    if not ai_decision:
        print("Ollama Guardian failed/skipped, trying Gemini...")
        ai_decision = call_gemini_guardian(message)
        
    # Process AI Response
    if ai_decision:
        # Clean up response (sometimes models add extra text)
        clean_decision = ai_decision.split('\n')[0].strip()
        
        if clean_decision.upper().startswith("APPROVE"):
            return "APPROVE", None
        elif clean_decision.upper().startswith("REJECT"):
            # Extract reason: "REJECT: reason"
            parts = clean_decision.split(":", 1)
            reason = parts[1].strip() if len(parts) > 1 else "Violates community guidelines"
            return "REJECT", reason
            
    # Fallback if both AIs fail (Fail Safe: Approve simple, Reject complex/risky)
    # For safety, we'll run the legacy keyword check as a final fallback
    
    print("WARNING: AI Guardian unavailable. Using limited keyword fallback.")
    message_lower = message.lower()
    for keyword in HATE_SPEECH_KEYWORDS:
        if keyword in message_lower:
            return "REJECT", "Contains prohibited content (safety fallback)"
            
    return "APPROVE", None # If safe fallback

