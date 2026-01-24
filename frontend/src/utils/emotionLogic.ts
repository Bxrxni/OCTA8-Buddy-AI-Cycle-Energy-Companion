/**
 * Emotional Support Logic
 * Provides personalized emotional support based on mood, energy, and cycle phase.
 */

import type { DailyLog, UserProfile } from '../types';

// ─────────────────────────────────────────────────────────────────────────────
// Interfaces
// ─────────────────────────────────────────────────────────────────────────────

export interface EmotionalSupportData {
    dailyInsight: string;
    motivationMessage: string;
    stressReliefTip: string;
    breathingExercise: BreathingStep[];
    comfortActivity: string;
}

export interface BreathingStep {
    step: number;
    instruction: string;
    duration: string;
}

type CyclePhase = 'menstrual' | 'follicular' | 'ovulatory' | 'luteal';

// ─────────────────────────────────────────────────────────────────────────────
// Content Libraries
// ─────────────────────────────────────────────────────────────────────────────

const DAILY_INSIGHTS: Record<string, string[]> = {
    low_mood: [
        "It's okay not to be okay today. Your feelings are valid, and this moment will pass. 💙",
        "Some days are harder than others. Be gentle with yourself today. 🌸",
        "You're carrying a lot right now. It's okay to take things slow. 💜",
    ],
    medium_mood: [
        "You're doing better than you think. Keep going at your own pace. ✨",
        "Today is a fresh start. Take it one step at a time. 🌿",
        "You have the strength to get through today. Believe in yourself. 💪",
    ],
    high_mood: [
        "Your positive energy is inspiring! Spread that joy today. ☀️",
        "You're glowing today! Use this energy to do something you love. 🌟",
        "What a wonderful day to be you! Embrace every moment. 💛",
    ],
    default: [
        "You're doing great 💙 Keep going.",
        "Every day is a new opportunity to be kind to yourself. 🌷",
        "Remember: you are worthy of love and care. 💚",
    ]
};

const MOTIVATION_MESSAGES: Record<CyclePhase, string[]> = {
    menstrual: [
        "Rest is productive. Your body is doing incredible work right now. 🌙",
        "This is your time to slow down and recharge. Honor your body's needs. 💤",
        "You don't have to be productive every day. Rest is essential. 🫂",
    ],
    follicular: [
        "Your energy is rising! This is a great time to start new projects. 🚀",
        "You're entering a creative phase. Let your ideas flow freely. 🎨",
        "Fresh energy, fresh possibilities. What will you create today? ✨",
    ],
    ovulatory: [
        "You're at your peak! Your communication and social skills are shining. 💃",
        "This is your time to connect, collaborate, and celebrate yourself. 🌟",
        "Your confidence is radiant. Share your voice with the world. 🎤",
    ],
    luteal: [
        "It's okay to need more alone time. Self-care is your priority now. 🛁",
        "Nesting energy is strong. Create a cozy space for yourself. 🕯️",
        "Listen to your intuition - it's especially strong during this phase. 🔮",
    ]
};

const STRESS_RELIEF_TIPS: Record<string, string[]> = {
    low_energy: [
        "Try a 5-minute guided meditation or simply close your eyes and breathe. 🧘",
        "Gentle stretching can help release tension without using too much energy. 🌊",
        "Listen to calming music or nature sounds for instant relaxation. 🎵",
    ],
    medium_energy: [
        "Take a short walk outside - even 10 minutes can reset your mood. 🚶‍♀️",
        "Journal your thoughts - writing helps process emotions. 📝",
        "Call a friend or loved one for a quick chat. Connection heals. 📞",
    ],
    high_energy: [
        "Channel your energy into movement - dance, yoga, or a workout. 💪",
        "Organize something small - a drawer, your desk, or your thoughts. ✨",
        "Do something creative - paint, cook, or play music. 🎨",
    ],
    default: [
        "Take three deep breaths right now. In... and out... 🌬️",
        "Place your hand on your heart and remind yourself: you are safe. 💚",
        "Step away from screens for 5 minutes and look at something natural. 🌿",
    ]
};

const COMFORT_ACTIVITIES: Record<CyclePhase, string[]> = {
    menstrual: [
        "Wrap yourself in a cozy blanket with a warm cup of tea. ☕",
        "Watch your favorite comfort show or movie. 🎬",
        "Take a warm bath with some soothing essential oils. 🛁",
    ],
    follicular: [
        "Try a new recipe or revisit a favorite one. 🍳",
        "Start reading that book you've been putting off. 📚",
        "Go for a nature walk and soak in the fresh air. 🌲",
    ],
    ovulatory: [
        "Plan a fun outing with friends or family. 🎉",
        "Try a new workout class or dance session. 💃",
        "Treat yourself to something special - you deserve it! 🎁",
    ],
    luteal: [
        "Create a cozy corner with candles and soft music. 🕯️",
        "Do some gentle self-care: face mask, skincare routine. ✨",
        "Spend time with a pet or watch cute animal videos. 🐱",
    ]
};

const BREATHING_EXERCISES: BreathingStep[][] = [
    // Box Breathing
    [
        { step: 1, instruction: "Breathe in slowly through your nose", duration: "4 seconds" },
        { step: 2, instruction: "Hold your breath gently", duration: "4 seconds" },
        { step: 3, instruction: "Exhale slowly through your mouth", duration: "4 seconds" },
        { step: 4, instruction: "Hold empty and rest", duration: "4 seconds" },
    ],
    // 4-7-8 Breathing
    [
        { step: 1, instruction: "Inhale quietly through your nose", duration: "4 seconds" },
        { step: 2, instruction: "Hold your breath peacefully", duration: "7 seconds" },
        { step: 3, instruction: "Exhale completely through mouth", duration: "8 seconds" },
        { step: 4, instruction: "Repeat 3-4 times for calm", duration: "as needed" },
    ],
    // Simple Calming Breath
    [
        { step: 1, instruction: "Place one hand on your heart", duration: "steady" },
        { step: 2, instruction: "Breathe in deeply and slowly", duration: "5 seconds" },
        { step: 3, instruction: "Feel your chest rise gently", duration: "hold" },
        { step: 4, instruction: "Release with a sigh of relief", duration: "5 seconds" },
    ]
];

// ─────────────────────────────────────────────────────────────────────────────
// Helper Functions
// ─────────────────────────────────────────────────────────────────────────────

const getRandomItem = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

const determineCyclePhase = (cycleDay: number, cycleLength: number = 28): CyclePhase => {
    const percentThrough = cycleDay / cycleLength;

    if (percentThrough <= 0.17) return 'menstrual';      // Days 1-5
    if (percentThrough <= 0.46) return 'follicular';     // Days 6-13
    if (percentThrough <= 0.57) return 'ovulatory';      // Days 14-16
    return 'luteal';                                      // Days 17-28
};

const getMoodCategory = (moodLevel?: number): string => {
    if (!moodLevel) return 'default';
    if (moodLevel <= 2) return 'low_mood';
    if (moodLevel <= 3) return 'medium_mood';
    return 'high_mood';
};

const getEnergyCategory = (energyLevel?: number): string => {
    if (!energyLevel) return 'default';
    if (energyLevel <= 2) return 'low_energy';
    if (energyLevel <= 3) return 'medium_energy';
    return 'high_energy';
};

// ─────────────────────────────────────────────────────────────────────────────
// Main Function
// ─────────────────────────────────────────────────────────────────────────────

interface EmotionalSupportInput {
    logs: Record<string, DailyLog>;
    user: UserProfile | null;
    cycleDay?: number;
}

/**
 * Get personalized emotional support content based on user's current state.
 */
export const getEmotionalSupport = (data: EmotionalSupportInput): EmotionalSupportData => {
    const today = new Date().toISOString().split('T')[0];
    const todayLog = data.logs[today];

    const moodLevel = todayLog?.mood?.level;
    const energyLevel = todayLog?.energy?.level;
    const cycleLength = data.user?.cycleLength || 28;
    const cycleDay = data.cycleDay || 1;

    const cyclePhase = determineCyclePhase(cycleDay, cycleLength);
    const moodCategory = getMoodCategory(moodLevel);
    const energyCategory = getEnergyCategory(energyLevel);

    // Get daily insight based on mood
    const insightPool = DAILY_INSIGHTS[moodCategory] || DAILY_INSIGHTS.default;
    const dailyInsight = getRandomItem(insightPool);

    // Get motivation based on cycle phase
    const motivationPool = MOTIVATION_MESSAGES[cyclePhase];
    const motivationMessage = getRandomItem(motivationPool);

    // Get stress relief based on energy
    const stressPool = STRESS_RELIEF_TIPS[energyCategory] || STRESS_RELIEF_TIPS.default;
    const stressReliefTip = getRandomItem(stressPool);

    // Get breathing exercise
    const breathingExercise = getRandomItem(BREATHING_EXERCISES);

    // Get comfort activity based on cycle phase
    const comfortPool = COMFORT_ACTIVITIES[cyclePhase];
    const comfortActivity = getRandomItem(comfortPool);

    return {
        dailyInsight,
        motivationMessage,
        stressReliefTip,
        breathingExercise,
        comfortActivity
    };
};

/**
 * Get fallback support message when no data is available.
 */
export const getFallbackSupport = (): EmotionalSupportData => ({
    dailyInsight: "You're doing great 💙 Keep going.",
    motivationMessage: "Every step forward is progress, no matter how small. ✨",
    stressReliefTip: "Take a moment to breathe. You've got this. 🌿",
    breathingExercise: BREATHING_EXERCISES[0],
    comfortActivity: "Do something that brings you joy today. 💜"
});
