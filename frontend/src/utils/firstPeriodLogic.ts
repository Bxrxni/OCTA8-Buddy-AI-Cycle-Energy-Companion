/**
 * First Period Support Logic
 * Provides emotional reassurance and gentle explanations for first period experiences.
 * Tone: Warm, protective, kind, non-judgmental (like a caring elder sister)
 */

// ─────────────────────────────────────────────────────────────────────────────
// Interfaces
// ─────────────────────────────────────────────────────────────────────────────

export interface FirstPeriodMessage {
    message: string;
    category: 'reassurance' | 'explanation' | 'comfort' | 'normalizing';
}

export interface FirstPeriodContext {
    emotion?: 'scared' | 'confused' | 'embarrassed' | 'overwhelmed' | 'curious';
}

// ─────────────────────────────────────────────────────────────────────────────
// Message Templates
// ─────────────────────────────────────────────────────────────────────────────

const REASSURANCE_MESSAGES: string[] = [
    "Hey sweetie, I know seeing blood can feel scary, but you're completely safe. This is your body growing up, and it's totally normal. You're going to be okay. 💗",
    "I understand this feels overwhelming right now. Take a deep breath with me. You are safe, this is natural, and I'm here for you. Everything is okay. 💕",
    "It's okay to feel scared or surprised. Your body is just doing what billions of women's bodies have done. You're safe, and this will pass. I'm proud of you. 🌸",
    "Sweet girl, you're not in danger. This is just your body starting a new chapter. It might feel strange, but you're perfectly healthy and safe. Take your time. 💜",
    "I know this wasn't what you expected today. Breathe slowly. You are okay. Your body is healthy and doing exactly what it should. You've got this. 🌷",
];

const EXPLANATION_MESSAGES: string[] = [
    "Your body is shedding a lining it made inside your belly. It's like cleaning house! The blood is just extra tissue leaving your body. Nothing is wrong. 🌼",
    "Think of it like this: your body prepared a cozy blanket inside, and now it's letting it go. The bleeding usually lasts a few days, then stops on its own. ✨",
    "This happens because your body is growing up. Every month, it gets ready for something, and when it doesn't happen, it resets. That's all this is. 🌺",
    "The blood you're seeing is totally normal. It's your body's way of starting fresh each month. It won't last forever—just a few days. You're doing great. 💫",
];

const COMFORT_MESSAGES: string[] = [
    "Right now, the best thing you can do is rest. Grab a warm blanket, maybe a heating pad on your belly if it aches, and breathe slowly. You deserve comfort. 🛋️",
    "Try putting something warm on your lower belly—it can help if you feel achey. Drink some water, and maybe listen to music you love. Be gentle with yourself. ☕",
    "If your belly feels uncomfortable, warmth really helps. A hot water bottle or warm towel can make you feel so much better. Rest as much as you need. 🫖",
    "Your body is working hard, so be kind to it. Rest when you're tired, eat something gentle like toast or fruit, and take slow, calming breaths. 🌿",
];

const NORMALIZING_MESSAGES: string[] = [
    "You know what? Every woman you know has been through this exact thing. Your mom, your aunts, your teachers—all of them. You're joining a pretty amazing club. 💪",
    "This happens to billions of people, and it's completely normal. You didn't do anything wrong, and there's nothing to be ashamed of. You're perfectly okay. 🌟",
    "It might feel like a big deal right now, but this is just part of growing up. It's natural, it's healthy, and it means your body is working perfectly. 🌈",
    "Every girl goes through this. Some start earlier, some later, but we all experience it. You're not alone, and you're doing beautifully. 💖",
];

const PAD_GUIDANCE_MESSAGES: string[] = [
    "If you need to use a pad, just stick it to your underwear—the sticky side goes down. Change it every few hours. You'll get the hang of it quickly! 🩹",
    "Pads are really simple to use. Unwrap it, stick it in your underwear, and change it when it feels full or every 3-4 hours. You've got this. ✨",
    "Using pads is easy once you try. Peel off the backing, press it onto your underwear, and remember to change it regularly. It'll feel natural soon. 🌸",
];

const LIGHT_FOOD_SUGGESTIONS: string[] = [
    "If you're hungry, try something gentle like toast with butter, crackers, bananas, or warm soup. Your tummy might appreciate simple foods. 🍞",
    "Sometimes light foods help. Think about eating crackers, rice, applesauce, or drinking warm tea. Whatever feels good to you. 🍵",
    "Gentle foods can be soothing. Maybe some oatmeal, fruit, or a warm drink? Listen to your body and eat what sounds good. 🥣",
];

// ─────────────────────────────────────────────────────────────────────────────
// Helper Functions
// ─────────────────────────────────────────────────────────────────────────────

const getRandomItem = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

/**
 * Get a supportive message based on emotional context
 */
export const getFirstPeriodMessage = (context?: FirstPeriodContext): FirstPeriodMessage => {
    const emotion = context?.emotion || 'scared';

    let messagePool: string[];
    let category: FirstPeriodMessage['category'];

    // Select message type based on emotion
    switch (emotion) {
        case 'scared':
        case 'overwhelmed':
            messagePool = REASSURANCE_MESSAGES;
            category = 'reassurance';
            break;
        case 'confused':
        case 'curious':
            messagePool = EXPLANATION_MESSAGES;
            category = 'explanation';
            break;
        case 'embarrassed':
            messagePool = NORMALIZING_MESSAGES;
            category = 'normalizing';
            break;
        default:
            messagePool = REASSURANCE_MESSAGES;
            category = 'reassurance';
    }

    return {
        message: getRandomItem(messagePool),
        category
    };
};

/**
 * Get a comfort suggestion
 */
export const getComfortSuggestion = (): string => {
    return getRandomItem(COMFORT_MESSAGES);
};

/**
 * Get pad usage guidance
 */
export const getPadGuidance = (): string => {
    return getRandomItem(PAD_GUIDANCE_MESSAGES);
};

/**
 * Get food suggestions
 */
export const getFoodSuggestion = (): string => {
    return getRandomItem(LIGHT_FOOD_SUGGESTIONS);
};

/**
 * Get a complete support package with varied messages
 */
export const getFirstPeriodSupportPackage = (emotion?: FirstPeriodContext['emotion']) => {
    const mainMessage = getFirstPeriodMessage({ emotion });

    // Randomly include additional helpful info (but not always, to keep it brief)
    const includeComfort = Math.random() > 0.5;
    const includePadInfo = Math.random() > 0.6;
    const includeFood = Math.random() > 0.7;

    return {
        main: mainMessage,
        comfort: includeComfort ? getComfortSuggestion() : null,
        padGuidance: includePadInfo ? getPadGuidance() : null,
        foodSuggestion: includeFood ? getFoodSuggestion() : null,
    };
};

/**
 * Get all available emotions for UI selection
 */
export const getAvailableEmotions = () => [
    { value: 'scared', label: 'Scared', emoji: '😰' },
    { value: 'confused', label: 'Confused', emoji: '😕' },
    { value: 'embarrassed', label: 'Embarrassed', emoji: '😳' },
    { value: 'overwhelmed', label: 'Overwhelmed', emoji: '😣' },
    { value: 'curious', label: 'Curious', emoji: '🤔' },
] as const;
