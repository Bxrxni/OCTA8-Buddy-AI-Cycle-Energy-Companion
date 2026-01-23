/**
 * Utility to calculate Stress Level and Recommended Workload
 * based on user's Mood and Energy inputs.
 */

export interface StressMetrics {
    stressScore: number;      // 1-10
    workloadScore: number;    // 1-10
    workloadLabel: string;    // 'Rest', 'Light', 'Normal', 'High Focus'
}

export const calculateStressAndWorkload = (mood: number, energy: number): StressMetrics => {
    // Ensure inputs are within expected range (1-5) just in case
    const safeMood = Math.max(1, Math.min(5, mood));
    const safeEnergy = Math.max(1, Math.min(5, energy));

    // 1. Calculate Stress Score (1-10)
    // Low Mood + Low Energy = High Stress
    // Formula: Inverse of sum. 
    // Max sum (5+5=10) -> Stress 1
    // Min sum (1+1=2) -> Stress 9
    // Adjusted: 12 - (Mood + Energy)
    let stressScore = 12 - (safeMood + safeEnergy);
    stressScore = Math.max(1, Math.min(10, stressScore));

    // 2. Calculate Workload Score (1-10)
    // High Mood + High Energy = High Workload
    // Formula: Sum of mood and energy
    // Min sum (1+1=2)
    // Max sum (5+5=10)
    const workloadScore = safeMood + safeEnergy;

    // 3. Determine Label
    let workloadLabel = 'Normal';
    if (workloadScore <= 3) {
        workloadLabel = 'Rest & Recovery';
    } else if (workloadScore <= 6) {
        workloadLabel = 'Light Tasks';
    } else if (workloadScore <= 8) {
        workloadLabel = 'Normal Workflow';
    } else {
        workloadLabel = 'High Focus';
    }

    return {
        stressScore,
        workloadScore,
        workloadLabel
    };
};
