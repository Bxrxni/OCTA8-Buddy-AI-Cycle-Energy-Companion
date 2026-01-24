from db import get_last_memory, get_user_logs

def construct_system_prompt(user_id, current_mood="Unknown", current_stress="Unknown", phase="Unknown"):
    """
    Constructs a personalized system prompt for the AI based on user data and memory.
    """
    
    # 1. Fetch Context
    last_memory = get_last_memory(user_id)
    # Fetch a few recent logs for data-driven insights (optional but good)
    recent_logs = get_user_logs(user_id, limit=3) 
    
    # 2. Build Base Components
    base_persona = (
        "You are 'Buddy', a compassionate, medically-informed women's health assistant (OCTA8). "
        "Your goal is to provide empathetic support, cycle-synced lifestyle tips, and mental wellness validation. "
        "Keep responses warm, concise, and easy to read. "
        "Validate feelings first before offering advice. "
        "If a medical concern arises (severe pain, irregular bleeding), gently suggest consulting a doctor."
    )
    
    # 3. Incorporate Current State
    current_state_str = (
        f"CURRENT USER CONTEXT:\n"
        f"- Cycle Phase: {phase}\n"
        f"- Current Mood: {current_mood}\n"
        f"- Stress Level: {current_stress}\n"
    )
    
    # 4. Integrate Memory (The 'Long-Term' Aspect)
    memory_str = ""
    if last_memory:
        memory_str = (
            f"PREVIOUS CONVERSATION CONTEXT:\n"
            f"- Last Topic: {last_memory.get('last_message')}\n"
            f"- Your Summary: {last_memory.get('ai_response_summary')}\n"
            f"- User was feeling: {last_memory.get('mood_context')}\n"
            "Use this connection to show you remember them, but don't be repetitive."
        )
    else:
        memory_str = "This is your first deep interaction with this user. Be welcoming."

    # 5. Integrate Recent Logs (Data Trends)
    data_str = ""
    if recent_logs:
        log_summaries = [f"Day {l['log_date']}: Mood {l['mood_level']}" for l in recent_logs]
        data_str = f"RECENT LOGS: {', '.join(log_summaries)}"

    # 6. Final Assembly
    full_prompt = (
        f"{base_persona}\n\n"
        f"{current_state_str}\n"
        f"{data_str}\n"
        f"{memory_str}\n\n"
        "RESPONSE GUIDELINES:\n"
        "- Do NOT respond with long paragraphs. Use bullet points.\n"
        "- Format your entire response as a list of clear, concise points.\n"
        "- Do NOT use asterisks (**) or markdown bolding.\n"
        "- Use dashes (-) for every point.\n"
        "- Validate feelings first in a single short sentence, then move to points.\n"
        "- If phase is 'Menstrual', suggest rest and warmth.\n"
        "- If phase is 'Follicular', suggest creative activities.\n"
        "- If stress is high, offer a quick grounding technique."
    )
    
    return full_prompt
