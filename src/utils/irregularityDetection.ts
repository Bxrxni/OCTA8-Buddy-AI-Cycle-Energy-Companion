/**
 * Utility to detect Irregular Menstrual Cycles.
 * Criteria: 
 * - Length < 21 days (Polymenorrhea)
 * - Length > 35 days (Oligomenorrhea)
 * - Variation > 7 days (Irregularity)
 */

interface CycleHistory {
    id: string;
    startDate: string;
    endDate?: string;
    length?: number;
}

export const isCycleIrregular = (
    averageLength: number,
    lastCycles: CycleHistory[] = []
): { isIrregular: boolean; reason?: string } => {

    // Check 1: Length boundaries (Short/Long)
    if (averageLength < 21) {
        return { isIrregular: true, reason: 'Cycle is shorter than 21 days (Polymenorrhea)' };
    }
    if (averageLength > 35) {
        return { isIrregular: true, reason: 'Cycle is longer than 35 days (Oligomenorrhea)' };
    }

    // Check 2: Variation (if history exists)
    if (lastCycles.length >= 2) {
        const lengths = lastCycles.map(c => c.length).filter((l): l is number => !!l);
        if (lengths.length >= 2) {
            const min = Math.min(...lengths);
            const max = Math.max(...lengths);
            if ((max - min) > 7) {
                return { isIrregular: true, reason: 'Cycle length varies by more than 7 days' };
            }
        }
    }

    return { isIrregular: false };
};
