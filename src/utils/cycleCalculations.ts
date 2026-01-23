import { differenceInDays } from 'date-fns';
import type { AppState } from '../types';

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

    // Ensure day is within typical cycle range (1-35)
    return Math.min(Math.max(daysSince, 1), 35);
};

export const getCyclePhase = (cycleDay: number): string => {
    if (cycleDay <= 5) return 'Menstrual Phase';
    if (cycleDay <= 13) return 'Follicular Phase';
    if (cycleDay <= 17) return 'Ovulatory Phase';
    return 'Luteal Phase';
};
