/**
 * Risk Alert System
 * Analyzes health logs to detect abnormal menstrual and health patterns.
 * Returns soft, supportive alert messages.
 */

import type { DailyLog, UserProfile } from '../types';

// ─────────────────────────────────────────────────────────────────────────────
// Interfaces
// ─────────────────────────────────────────────────────────────────────────────

export interface RiskAlert {
    id: string;
    type: 'pain' | 'flow' | 'cycle' | 'mood' | 'fatigue';
    severity: 'low' | 'medium' | 'high';
    message: string;
    suggestion: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// Detection Helpers
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Count consecutive days with a specific symptom
 */
const countConsecutiveDaysWithSymptom = (
    logs: Record<string, DailyLog>,
    symptomId: string
): number => {
    const sortedDates = Object.keys(logs).sort().reverse();
    let count = 0;

    for (const date of sortedDates) {
        const log = logs[date];
        if (log.symptoms?.includes(symptomId)) {
            count++;
        } else {
            break;
        }
    }
    return count;
};

/**
 * Count total days with flow symptoms (any type)
 */
const countFlowDays = (logs: Record<string, DailyLog>): number => {
    const flowSymptoms = ['flow_spotting', 'flow_light', 'flow_medium', 'flow_heavy'];
    return Object.values(logs).filter(log =>
        log.symptoms?.some(s => flowSymptoms.includes(s))
    ).length;
};

/**
 * Count recent days with low mood (level 1 = "Awful")
 */
const countLowMoodDays = (logs: Record<string, DailyLog>, threshold: number = 1): number => {
    return Object.values(logs).filter(log =>
        log.mood && log.mood.level <= threshold
    ).length;
};

/**
 * Check for heavy fatigue combined with heavy flow
 */
const hasHeavyFatigueWithHeavyFlow = (logs: Record<string, DailyLog>): boolean => {
    return Object.values(logs).some(log => {
        const hasHeavyFlow = log.symptoms?.includes('flow_heavy');
        const hasLowEnergy = log.energy && log.energy.level <= 2;
        return hasHeavyFlow && hasLowEnergy;
    });
};

/**
 * Count days with severe pain (simulated via cramps symptom)
 * Note: Since we don't have a pain scale, we count consecutive days with cramps
 */
const countSeverePainDays = (logs: Record<string, DailyLog>): number => {
    return countConsecutiveDaysWithSymptom(logs, 'cramps');
};

// ─────────────────────────────────────────────────────────────────────────────
// Main Analysis Function
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Analyze health logs and return supportive risk alerts.
 * @param logs - User's daily health logs
 * @param user - User profile with cycle information
 * @returns Array of risk alerts (empty if no concerns detected)
 */
export const analyzeRisk = (
    logs: Record<string, DailyLog>,
    user: UserProfile | null
): RiskAlert[] => {
    const alerts: RiskAlert[] = [];

    if (!logs || Object.keys(logs).length === 0) {
        return alerts;
    }

    // ─────────────────────────────────────────────────────────────────────────
    // Rule 1: Persistent Pain (cramps for 3+ consecutive days)
    // ─────────────────────────────────────────────────────────────────────────
    const painDays = countSeverePainDays(logs);
    if (painDays >= 3) {
        alerts.push({
            id: 'persistent-pain',
            type: 'pain',
            severity: 'medium',
            message: `You've logged cramps for ${painDays} consecutive days.`,
            suggestion: 'Consider gentle stretches, a warm compress, or speaking with a healthcare provider if pain persists. 💜'
        });
    }

    // ─────────────────────────────────────────────────────────────────────────
    // Rule 2: Extended Flow Duration (>7 days)
    // ─────────────────────────────────────────────────────────────────────────
    const flowDays = countFlowDays(logs);
    if (flowDays > 7) {
        alerts.push({
            id: 'extended-flow',
            type: 'flow',
            severity: 'medium',
            message: `Your flow has been logged for ${flowDays} days this cycle.`,
            suggestion: 'Periods lasting more than 7 days may be worth discussing with your doctor. You\'re doing great tracking! 🌸'
        });
    }

    // ─────────────────────────────────────────────────────────────────────────
    // Rule 3: Cycle Length Irregularities
    // ─────────────────────────────────────────────────────────────────────────
    if (user?.cycleLength) {
        if (user.cycleLength < 21) {
            alerts.push({
                id: 'short-cycle',
                type: 'cycle',
                severity: 'low',
                message: 'Your cycle length is shorter than 21 days.',
                suggestion: 'Short cycles (polymenorrhea) can be normal but worth mentioning to your healthcare provider. 🌷'
            });
        } else if (user.cycleLength > 35) {
            alerts.push({
                id: 'long-cycle',
                type: 'cycle',
                severity: 'low',
                message: 'Your cycle length is longer than 35 days.',
                suggestion: 'Longer cycles (oligomenorrhea) happen sometimes. Tracking helps you understand your body better! 🦋'
            });
        }
    }

    // ─────────────────────────────────────────────────────────────────────────
    // Rule 4: Persistent Low Mood (level 1 for 5+ days)
    // ─────────────────────────────────────────────────────────────────────────
    const lowMoodDays = countLowMoodDays(logs);
    if (lowMoodDays >= 5) {
        alerts.push({
            id: 'persistent-low-mood',
            type: 'mood',
            severity: 'medium',
            message: `You've been feeling low for ${lowMoodDays} days recently.`,
            suggestion: 'Your feelings are valid. Consider reaching out to someone you trust or a mental health professional. 💚'
        });
    }

    // ─────────────────────────────────────────────────────────────────────────
    // Rule 5: Heavy Fatigue + Heavy Flow
    // ─────────────────────────────────────────────────────────────────────────
    if (hasHeavyFatigueWithHeavyFlow(logs)) {
        alerts.push({
            id: 'fatigue-heavy-flow',
            type: 'fatigue',
            severity: 'medium',
            message: 'You\'ve logged heavy flow with low energy levels.',
            suggestion: 'Heavy bleeding can sometimes cause fatigue. Stay hydrated and consider iron-rich foods. 🍃'
        });
    }

    return alerts;
};
