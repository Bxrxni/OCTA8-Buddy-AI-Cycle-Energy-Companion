"""
AI Guardian - Content Moderation System
For Anonymous Emotional Support Community

Purpose: Maintain a safe, respectful, non-judgmental, and emotion-focused space.
"""

import re
from typing import Tuple, Optional

# ═════════════════════════════════════════════════════════════════════════════
# PRIVACY PATTERNS - Block personal information
# ═════════════════════════════════════════════════════════════════════════════

# Email patterns
EMAIL_PATTERN = re.compile(r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b')

# Phone number patterns (various formats)
PHONE_PATTERNS = [
    re.compile(r'\b\d{3}[-.]?\d{3}[-.]?\d{4}\b'),  # 123-456-7890, 123.456.7890
    re.compile(r'\b\d{10,11}\b'),                   # 1234567890, 12345678901
    re.compile(r'\+\d{1,3}[-.\s]?\d{6,14}\b'),     # +1-123-456-7890
]

# Social media handles
SOCIAL_MEDIA_PATTERN = re.compile(r'@[\w]+|instagram|tiktok|snapchat|facebook|twitter|whatsapp', re.IGNORECASE)

# School/location indicators
LOCATION_KEYWORDS = [
    'school name', 'high school', 'college name', 'university', 
    'street address', 'my address', 'i live at', 'my location',
    'zip code', 'postal code', 'meet me at'
]

# Personal identifiers (Full names with first and last)
NAME_PATTERNS = [
    r'\bmy name is ([A-Z][a-z]+\s+[A-Z][a-z]+)',  # my name is John Smith
    r'\bi am ([A-Z][a-z]+\s+[A-Z][a-z]+)',        # i am Sarah Johnson  
    r'\bcall me ([A-Z][a-z]+\s+[A-Z][a-z]+)',     # call me Jane Doe
]

# ═════════════════════════════════════════════════════════════════════════════
# HARMFUL CONTENT PATTERNS
# ═════════════════════════════════════════════════════════════════════════════

# Hate speech and harassment
HATE_SPEECH_KEYWORDS = [
    'stupid', 'idiot', 'retard', 'dumb', 'loser', 'ugly', 'fat',
    'kill yourself', 'kys', 'die', 'hate you', 'worthless',
    'pathetic', 'disgusting', 'freak', 'slut', 'whore', 'bitch',
    'shut up', 'nobody cares', 'attention seeker', 'fake',
]

# Self-harm instructions (blocked)
SELF_HARM_INSTRUCTIONS = [
    'how to cut', 'where to cut', 'cutting tutorial',
    'how to hurt', 'suicide method', 'ways to die',
    'overdose on', 'pills to take', 'how many pills',
]

# Sexual/explicit content
SEXUAL_KEYWORDS = [
    'nudes', 'naked', 'sex', 'porn', 'dick', 'pussy', 'cock',
    'masturbat', 'orgasm', 'sexual', 'horny', 'aroused',
]

# Medical diagnosis (not advice)
MEDICAL_DIAGNOSIS_PHRASES = [
    'you have', 'you are diagnosed', 'you might have',
    'you should take', 'take this medicine', 'take medication',
    'stop your medication', 'stop taking',
    'don\'t see a doctor', 'you don\'t need therapy',
    'don\'t need to see', 'skip your appointment'
]

# ═════════════════════════════════════════════════════════════════════════════
# ALLOWED EMOTIONAL EXPRESSIONS (Safe List)
# ═════════════════════════════════════════════════════════════════════════════

SAFE_EMOTIONAL_KEYWORDS = [
    'sad', 'happy', 'scared', 'anxious', 'worried', 'stressed',
    'overwhelmed', 'confused', 'tired', 'exhausted', 'lonely',
    'upset', 'frustrated', 'angry', 'hurt', 'pain', 'ache',
    'period', 'cramps', 'pms', 'cycle', 'bleeding', 'menstrual',
    'mood swing', 'emotional', 'cry', 'tears', 'depressed',
    'feeling down', 'not okay', 'struggling', 'hard time',
]

# ═════════════════════════════════════════════════════════════════════════════
# MODERATION FUNCTIONS
# ═════════════════════════════════════════════════════════════════════════════

def check_privacy_violation(message: str) -> Tuple[bool, Optional[str]]:
    """
    Check if message contains personal information.
    Returns: (is_violation, reason)
    """
    message_lower = message.lower()
    
    # Check for emails
    if EMAIL_PATTERN.search(message):
        return True, "Contains email address"
    
    # Check for phone numbers
    for pattern in PHONE_PATTERNS:
        if pattern.search(message):
            return True, "Contains phone number"
    
    # Check for social media
    if SOCIAL_MEDIA_PATTERN.search(message):
        return True, "Contains social media information"
    
    # Check for location keywords (includes school names)
    for keyword in LOCATION_KEYWORDS:
        if keyword in message_lower:
            return True, "Contains location information"
    
    # Check for school mentions with potential names
    if 'high school' in message_lower or 'high' in message_lower:
        # Check if there's a capitalized word before "High" (school name)
        if re.search(r'([A-Z][a-z]+)\s+(High|School)', message):
            return True, "Contains school information"
    
    # Check for full names
    for pattern in NAME_PATTERNS:
        if re.search(pattern, message, re.IGNORECASE):
            return True, "Contains personal name"
    
    # Additional check: If message contains "I'm" + Capitalized Word + Capitalized Word
    if re.search(r"I'?m\s+([A-Z][a-z]+\s+[A-Z][a-z]+)", message):
        return True, "Contains personal name"
    
    return False, None


def check_hate_speech(message: str) -> Tuple[bool, Optional[str]]:
    """
    Check if message contains hate speech or harassment.
    Returns: (is_violation, reason)
    """
    message_lower = message.lower()
    
    for keyword in HATE_SPEECH_KEYWORDS:
        if keyword in message_lower:
            return True, "Contains hate speech or harassment"
    
    return False, None


def check_self_harm_instructions(message: str) -> Tuple[bool, Optional[str]]:
    """
    Check if message contains self-harm instructions.
    NOTE: Expressing feelings about self-harm is ALLOWED.
          Only INSTRUCTIONS are blocked.
    Returns: (is_violation, reason)
    """
    message_lower = message.lower()
    
    for phrase in SELF_HARM_INSTRUCTIONS:
        if phrase in message_lower:
            return True, "Contains self-harm instructions"
    
    return False, None


def check_sexual_content(message: str) -> Tuple[bool, Optional[str]]:
    """
    Check if message contains explicit sexual content.
    Returns: (is_violation, reason)
    """
    message_lower = message.lower()
    
    for keyword in SEXUAL_KEYWORDS:
        if keyword in message_lower:
            return True, "Contains explicit content"
    
    return False, None


def check_medical_advice(message: str) -> Tuple[bool, Optional[str]]:
    """
    Check if message contains medical diagnosis/advice.
    Returns: (is_violation, reason)
    """
    message_lower = message.lower()
    
    for phrase in MEDICAL_DIAGNOSIS_PHRASES:
        if phrase in message_lower:
            return True, "Contains medical advice or diagnosis"
    
    return False, None


def moderate_content(message: str) -> Tuple[str, Optional[str]]:
    """
    Main moderation function.
    
    Args:
        message: User's message to moderate
    
    Returns:
        ("APPROVE", None) or ("REJECT", "reason")
    """
    
    # Empty messages
    if not message or message.strip() == "":
        return "REJECT", "Empty message"
    
    # Check privacy violations
    is_violation, reason = check_privacy_violation(message)
    if is_violation:
        return "REJECT", reason
    
    # Check hate speech
    is_violation, reason = check_hate_speech(message)
    if is_violation:
        return "REJECT", reason
    
    # Check self-harm instructions
    is_violation, reason = check_self_harm_instructions(message)
    if is_violation:
        return "REJECT", reason
    
    # Check sexual content
    is_violation, reason = check_sexual_content(message)
    if is_violation:
        return "REJECT", reason
    
    # Check medical advice
    is_violation, reason = check_medical_advice(message)
    if is_violation:
        return "REJECT", reason
    
    # All checks passed
    return "APPROVE", None


# ═════════════════════════════════════════════════════════════════════════════
# TESTING UTILITIES (Optional - for debugging)
# ═════════════════════════════════════════════════════════════════════════════

def test_moderator():
    """Test cases for the moderator."""
    
    test_cases = [
        # SHOULD APPROVE
        ("I'm feeling really sad today and I don't know why", True),
        ("My period cramps are so bad, I can barely move", True),
        ("I'm so anxious about school, everything feels overwhelming", True),
        ("Sometimes I feel like nobody understands me", True),
        ("I hate my period, it makes me feel awful", True),
        
        # SHOULD REJECT
        ("My email is test@gmail.com, message me", False),
        ("Call me at 123-456-7890", False),
        ("I'm Sarah Johnson from Lincoln High", False),
        ("You're so stupid, nobody cares about you", False),
        ("Here's how to cut properly without getting caught", False),
        ("Let me send you nudes", False),
        ("You should stop taking your medication", False),
        ("Add me on @instagram", False),
    ]
    
    print("Running Moderator Tests...")
    print("=" * 60)
    
    for message, should_approve in test_cases:
        result, reason = moderate_content(message)
        
        expected = "APPROVE" if should_approve else "REJECT"
        status = "[PASS]" if result == expected else "[FAIL]"
        
        print(f"\n{status}")
        print(f"Message: {message[:50]}...")
        print(f"Expected: {expected}")
        print(f"Got: {result}")
        if reason:
            print(f"Reason: {reason}")
    
    print("\n" + "=" * 60)


if __name__ == "__main__":
    # Run tests if executed directly
    test_moderator()
