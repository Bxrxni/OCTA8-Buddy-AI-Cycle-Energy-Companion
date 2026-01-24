// Cycle Logic Utility for 28-day menstrual cycle
// src/utils/cycleLogic.ts

export interface CycleInfo {
    phase: string;
    title: string;
    message: string;
    emoji: string;
    color: string;
}

/**
 * Get cycle information based on the day (1-28)
 * @param day - Current cycle day (1-28)
 * @returns CycleInfo object with phase, title, message, emoji, and color
 */
export const getCycleInfo = (day: number): CycleInfo => {
    // Ensure day is within valid range
    const normalizedDay = Math.max(1, Math.min(28, day));

    // Days 1-5: Menstrual Phase
    if (normalizedDay <= 5) {
        return {
            phase: 'Menstrual Phase',
            title: 'Time to Rest & Restore',
            message: 'Your body is shedding. Focus on rest, gentle movement, and iron-rich foods. Be kind to yourself today.',
            emoji: '🌙',
            color: 'from-red-500 to-pink-600'
        };
    }

    // Days 6-13: Follicular Phase
    if (normalizedDay <= 13) {
        return {
            phase: 'Follicular Phase',
            title: 'Rising Energy!',
            message: 'Estrogen is rising, bringing fresh energy. Great time for new projects, learning, and creativity!',
            emoji: '🌱',
            color: 'from-green-500 to-teal-600'
        };
    }

    // Days 14-16: Ovulation Phase
    if (normalizedDay <= 16) {
        return {
            phase: 'Ovulation Phase',
            title: "You're Glowing Today!",
            message: 'Peak energy and confidence! Your communication skills shine. Perfect for social activities and presentations.',
            emoji: '✨',
            color: 'from-primary-600 to-secondary-600'
        };
    }

    // Days 17-28: Luteal Phase
    return {
        phase: 'Luteal Phase',
        title: 'Time to Wind Down',
        message: 'Energy starts to dip. Focus on calming activities, comfort foods, and stress management. You\'ve got this!',
        emoji: '🍂',
        color: 'from-amber-500 to-orange-600'
    };
};

/**
 * Get phase color for UI styling
 * @param phase - Phase name
 * @returns Tailwind gradient class
 */
export const getPhaseGradient = (phase: string): string => {
    const gradients: Record<string, string> = {
        'Menstrual Phase': 'from-red-500 to-pink-600',
        'Follicular Phase': 'from-green-500 to-teal-600',
        'Ovulation Phase': 'from-primary-600 to-secondary-600',
        'Luteal Phase': 'from-amber-500 to-orange-600'
    };
    return gradients[phase] || 'from-primary-600 to-secondary-600';
};

/**
 * Validate cycle day input
 * @param value - Input value to validate
 * @returns Valid day number (1-28) or null if invalid
 */
export const validateCycleDay = (value: string): number | null => {
    if (value === '') return null;
    const num = parseInt(value, 10);
    if (isNaN(num) || num < 1 || num > 28) return null;
    return num;
};
