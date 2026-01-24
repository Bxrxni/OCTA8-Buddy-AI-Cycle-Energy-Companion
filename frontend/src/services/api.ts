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

export interface ChatMessage {
    id: number;
    user_id: number;
    sender: string; // 'user' or 'bot'
    message: string;
    created_at: string;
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


    // AI Chat (New Supabase Schema)
    chat: async (userId: string, message: string, context: { mood: string; stress: string; phase: string; user_name?: string }) => {
        try {
            const response = await fetch(`${API_URL}/chat`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    user_id: userId, // UUID
                    message,
                    mood: context.mood,
                    stress: context.stress,
                    phase: context.phase,
                    user_name: context.user_name || ''
                }),
            });
            if (!response.ok) throw new Error('Chat failed');
            return await response.json();
        } catch (e) {
            console.error('Chat failed', e);
            throw e;
        }
    },

    // Save Buddy Chat Message (Persistence)
    saveBuddyChat: async (userId: string, role: 'user' | 'assistant', message: string) => {
        try {
            const response = await fetch(`${API_URL}/chat/save`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ user_id: userId, role, message })
            });
            return await response.json();
        } catch (e) {
            console.error('Failed to save buddy chat', e);
        }
    },

    // Get Buddy Chat History
    getBuddyChatHistory: async (userId: string) => {
        try {
            const response = await fetch(`${API_URL}/chat/history?user_id=${userId}`);
            if (!response.ok) throw new Error('Failed to fetch chat history');
            return await response.json();
        } catch (e) {
            console.error('Failed to fetch chat history', e);
            return { messages: [] };
        }
    },

    // Clear Buddy Chat History
    clearBuddyChatHistory: async (userId: string) => {
        try {
            const response = await fetch(`${API_URL}/chat/clear?user_id=${userId}`, {
                method: 'DELETE'
            });
            return await response.json();
        } catch (e) {
            console.error('Failed to clear chat history', e);
            return { error: 'Failed to clear history' };
        }
    },

    // Get Chat History (Legacy - can keep for backward compatibility or remove)
    getChatHistory: async (userId: number, limit: number = 50) => {
        try {
            const response = await fetch(`${API_URL}/chat/history?user_id=${userId}&limit=${limit}`);
            if (!response.ok) throw new Error('Failed to fetch chat history');
            return await response.json();
        } catch (e) {
            console.error('Failed to fetch chat history', e);
            return { messages: [], count: 0 };
        }
    },

    // Save individual chat message (if needed for manual sync)
    saveChatMessage: async (_userId: number, _sender: string, _message: string) => {
        try {
            // Note: This is handled automatically by the /api/chat endpoint
            // This method is here for potential future use
            console.log('Message saved via /api/chat endpoint');
            return true;
        } catch (e) {
            console.error('Failed to save chat message', e);
            return false;
        }
    }
};

