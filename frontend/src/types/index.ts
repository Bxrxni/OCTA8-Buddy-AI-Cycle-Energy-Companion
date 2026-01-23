export interface UserProfile {
    id?: number; // Added for backend compatibility
    name: string;
    age: number;
    firstPeriodDate: string | null; // ISO Date string
    cycleLength: number; // average in days
    periodLength: number; // average in days
    healthGoals: string[];
    dietaryRestrictions: string[];
    themePreference: 'light' | 'dark' | 'system';
}

export interface CycleData {
    id: string;
    startDate: string;
    endDate?: string;
    symptoms: string[];
    flow: 'light' | 'medium' | 'heavy' | 'spotting';
    notes?: string;
}

export interface DailyLog {
    date: string; // ISO Date string (YYYY-MM-DD)
    mood?: {
        level: 1 | 2 | 3 | 4 | 5; // 1 (sad) to 5 (happy)
        labels: string[]; // e.g., 'anxious', 'energetic'
    };
    energy?: {
        level: 1 | 2 | 3 | 4 | 5; // 1 (low) to 5 (high)
    };
    symptoms?: string[];
    sleep?: number; // hours
    water?: number; // glasses
    nutrition?: string[]; // tags or meal types
}

export interface AppState {
    user: UserProfile | null;
    cycles: CycleData[];
    logs: Record<string, DailyLog>; // map date to log
}

export const INITIAL_STATE: AppState = {
    user: null,
    cycles: [],
    logs: {},
};
