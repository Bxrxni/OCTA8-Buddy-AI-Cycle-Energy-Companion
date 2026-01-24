/**
 * Empathetic fallback responses for offline mode or when AI is unavailable.
 * Mirrors backend logic for consistency.
 */

export interface FallbackContext {
    mood: string;
    stress: string;
    phase: string;
    userName?: string;
}

export const getFallbackMessage = (context: FallbackContext): string => {
    const { mood, stress, phase, userName = '' } = context;
    const namePart = userName ? `${userName}, ` : '';

    // Detect emotional state from context
    // Check for low mood states
    if (
        mood === '1' ||
        mood === '2' ||
        mood === '1/5' ||
        mood === '2/5' ||
        mood.toLowerCase().includes('sad') ||
        mood.toLowerCase().includes('awful') ||
        mood.toLowerCase().includes('bad')
    ) {
        return `I'm here with you, ${namePart}💙 It's okay to not feel okay. Tell me what's on your mind.`;
    }

    // Check for high stress
    if (
        stress.toLowerCase().includes('high') ||
        stress === '8' ||
        stress === '9' ||
        stress === '10' ||
        stress === '8/10' ||
        stress === '9/10' ||
        stress === '10/10'
    ) {
        return `I hear you, ${namePart}🌸 That sounds really overwhelming. Let's take this one step at a time together.`;
    }

    // Check phase-specific responses
    const phaseLower = phase.toLowerCase();

    if (phaseLower.includes('menstrual') || phaseLower.includes('period')) {
        return `I'm here for you during your period, ${namePart}💜 Rest and self-care are so important right now. How can I support you?`;
    }

    if (phaseLower === 'follicular') {
        return `I'm here with you, ${namePart}✨ This is a great time for new beginnings. What's on your mind?`;
    }

    if (phaseLower === 'ovulatory' || phaseLower === 'ovulation') {
        return `Hey ${namePart}🌟 You're in your power phase! How can I help you make the most of it?`;
    }

    if (phaseLower === 'luteal') {
        return `I'm here for you, ${namePart}🌙 I know this phase can be challenging. Let's talk through it together.`;
    }

    // Default fallback
    return `I'm here with you, ${namePart}💙 I might not have all the answers right now, but I'm listening. What's on your mind?`;
};

/**
 * Get context-aware template responses for specific emotions
 */
export const getEmotionTemplate = (emotion: string, userName: string = ''): string => {
    const name = userName ? `${userName}, ` : '';

    const templates: Record<string, string> = {
        sadness: `I'm so sorry you're feeling this way, ${name}💙 Your feelings are valid. Would you like to talk about it?`,
        stress: `That sounds really stressful, ${name}🌸 Let's work through this together. What's weighing on you most?`,
        pain: `I'm sorry you're in pain, ${name}💜 Pain during your cycle is common, but that doesn't make it easier. Have you tried any relief methods?`,
        confusion: `It's okay to feel confused, ${name}✨ Women's health can be complex. What would you like to understand better?`,
        anxiety: `I hear your anxiety, ${name}🌙 Let's take a deep breath together. What's making you feel anxious right now?`,
        joy: `I love seeing you happy, ${name}🌟 That's wonderful! Tell me more about what's bringing you joy today!`,
    };

    return templates[emotion.toLowerCase()] || getFallbackMessage({
        mood: 'Unknown',
        stress: 'Unknown',
        phase: 'Unknown',
        userName
    });
};
