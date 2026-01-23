/**
 * Utility to calculate Menstrual Cycle Phase
 * based on days since last period.
 */

export type PhaseName = 'Menstrual' | 'Follicular' | 'Ovulation' | 'Luteal' | 'Unknown';

export const calculateCyclePhase = (daysAfterPeriod: number): PhaseName => {
    // Validate input range (1-35 as per requirement, though logic handles up to 28+ explicitly)
    if (isNaN(daysAfterPeriod) || daysAfterPeriod < 1 || daysAfterPeriod > 35) {
        return 'Unknown';
    }

    if (daysAfterPeriod <= 5) {
        return 'Menstrual';
    } else if (daysAfterPeriod <= 13) {
        return 'Follicular';
    } else if (daysAfterPeriod <= 16) {
        return 'Ovulation';
    } else if (daysAfterPeriod <= 28) {
        return 'Luteal';
    } else {
        // As per requirement, 17-28 is Luteal. 
        // The prompt says "Otherwise -> Unknown", but typically cycles go up to 35.
        // Given constraint "1-35" input and logic "17-28 -> Luteal", 
        // implies 29-35 might be "Unknown" or maybe extended Luteal. 
        // I will strictly follow "17-28 -> Luteal, Otherwise -> Unknown".
        return 'Unknown';
    }
};
