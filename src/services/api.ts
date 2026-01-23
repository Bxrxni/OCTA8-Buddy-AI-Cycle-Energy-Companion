/**
 * API Service for connecting to the Backend (MySQL).
 * This service mimics the frontend calls you'll need to make to your Python backend.
 */

// 1. Data Interfaces (matching MySQL schema)
export interface DailyLog {
    id?: number;
    userId: number;
    date: string; // YYYY-MM-DD
    moodLevel: number;
    energyLevel: number;
    stressLevel: number;
    symptoms: string[];
    cycleDay: number;
    phase: string;
}

export interface User {
    id: number;
    username: string;
    token?: string;
}

// 2. API Functions
const API_URL = 'http://localhost:5000/api'; // Example backend URL

export const api = {
    // Authentication
    login: async (username: string, password: string): Promise<User | null> => {
        try {
            const response = await fetch(`${API_URL}/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });
            if (!response.ok) throw new Error('Login failed');
            return await response.json();
        } catch (e) {
            console.error(e);
            return null;
        }
    },

    // Save Data
    saveLog: async (log: DailyLog) => {
        try {
            const response = await fetch(`${API_URL}/logs`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(log)
            });
            return await response.json();
        } catch (e) {
            console.error('Failed to save log', e);
        }
    },

    // Fetch History (User-Specific)
    getHistory: async (userId: number) => {
        try {
            const response = await fetch(`${API_URL}/logs?user_id=${userId}`);
            return await response.json();
        } catch (e) {
            console.error('Failed to fetch history', e);
            return [];
        }
    },

    // AI Chat
    chat: async (userId: number, message: string, context: { mood: string; stress: string; phase: string }) => {
        try {
            const response = await fetch(`${API_URL}/chat`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    user_id: userId,
                    message,
                    mood: context.mood,
                    stress: context.stress,
                    phase: context.phase
                }),
            });
            if (!response.ok) throw new Error('Chat failed');
            return await response.json();
        } catch (e) {
            console.error('Chat failed', e);
            throw e;
        }
    }
};

