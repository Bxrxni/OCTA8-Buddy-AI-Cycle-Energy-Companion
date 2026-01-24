import { differenceInDays } from 'date-fns';
import type { AppState } from '../types';

// Standard 28-day menstrual cycle
const CYCLE_LENGTH = 28;

export const calculateCycleDay = (state: AppState): number => {
    if (!state.cycles || state.cycles.length === 0) {
        return 1; // Default to day 1 if no cycle data
    }

    // Find the most recent cycle start date
    const sortedCycles = [...state.cycles].sort((a, b) =>
        new Date(b.startDate).getTime() - new Date(a.startDate).getTime()
    );

    const lastPeriodStart = new Date(sortedCycles[0].startDate);
    const today = new Date();

    // Calculate days since period started
    const daysSince = differenceInDays(today, lastPeriodStart) + 1; // +1 because period start is day 1

    // Keep within 28-day cycle (wrap around if needed)
    if (daysSince > CYCLE_LENGTH) {
        return ((daysSince - 1) % CYCLE_LENGTH) + 1;
    }

    return Math.max(daysSince, 1);
};

export const getCyclePhase = (cycleDay: number): string => {
    // Standard 28-day menstrual cycle phases:
    // Menstrual Phase: Days 1-5 (bleeding)
    // Follicular Phase: Days 6-13 (preparing for ovulation)
    // Ovulatory Phase: Days 14-16 (ovulation window)
    // Luteal Phase: Days 17-28 (post-ovulation until next period)

    if (cycleDay <= 5) return 'Menstrual Phase';
    if (cycleDay <= 13) return 'Follicular Phase';
    if (cycleDay <= 16) return 'Ovulatory Phase';
    return 'Luteal Phase';
};

// Helper to get phase description
export const getPhaseDescription = (phase: string): string => {
    const descriptions: Record<string, string> = {
        'Menstrual Phase': 'Your body is shedding the uterine lining. Rest, stay hydrated, and focus on iron-rich foods.',
        'Follicular Phase': 'Energy is rising! Great time for new projects, socializing, and trying new activities.',
        'Ovulatory Phase': 'Peak energy and confidence. Your body is most fertile during this phase.',
        'Luteal Phase': 'Energy starts to decline. Focus on self-care, comfort foods, and stress management.'
    };
    return descriptions[phase] || '';
};
