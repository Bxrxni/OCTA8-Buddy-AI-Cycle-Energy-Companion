import React, { createContext, useContext, useEffect, useState } from 'react';
import { INITIAL_STATE } from '../types';
import type { AppState, DailyLog, UserProfile, CycleData } from '../types';
import { storage } from '../utils/storage';

interface AppContextType {
    state: AppState;
    updateUser: (user: UserProfile) => void;
    addCycle: (cycle: CycleData) => void;
    updateCycle: (cycle: CycleData) => void;
    updateDailyLog: (date: string, log: Partial<DailyLog>) => void;
    resetData: () => void;
    logout: () => void;
    toggleTheme: () => void;
    currentTheme: 'light' | 'dark';
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [state, setState] = useState<AppState>(storage.get());

    const [isDark, setIsDark] = useState<boolean>(() => {
        // Check localStorage first, then user preference, then default to light
        const saved = localStorage.getItem('theme');
        if (saved) return saved === 'dark';
        return false;
    });

    // Persist state changes
    useEffect(() => {
        storage.set(state);
    }, [state]);

    // Apply theme to HTML element whenever isDark changes
    useEffect(() => {
        const root = document.documentElement;
        console.log('🎨 Applying theme:', isDark ? 'dark' : 'light');

        if (isDark) {
            root.classList.add('dark');
            root.classList.remove('light');
        } else {
            root.classList.add('light');
            root.classList.remove('dark');
        }

        // Save to localStorage
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
        console.log('✅ HTML classes:', root.classList.toString());
    }, [isDark]);

    const toggleTheme = () => {
        console.log('🔘 Toggle clicked! Current:', isDark ? 'dark' : 'light');
        setIsDark(prev => !prev);
    };

    const updateUser = (user: UserProfile) => {
        setState(prev => ({ ...prev, user }));
    };

    const addCycle = (cycle: CycleData) => {
        setState(prev => ({
            ...prev,
            cycles: [...prev.cycles, cycle]
        }));
    };

    const updateCycle = (updatedCycle: CycleData) => {
        setState(prev => ({
            ...prev,
            cycles: prev.cycles.map(c => c.id === updatedCycle.id ? updatedCycle : c)
        }));
    };

    const updateDailyLog = (date: string, logUpdate: Partial<DailyLog>) => {
        setState(prev => {
            const existing = prev.logs[date] || { date };
            return {
                ...prev,
                logs: {
                    ...prev.logs,
                    [date]: { ...existing, ...logUpdate }
                }
            };
        });
    };

    const resetData = () => {
        setState(INITIAL_STATE);
        setIsDark(false);
        localStorage.removeItem('theme');
    };

    const logout = () => {
        setState(prev => ({ ...prev, user: null }));
    };

    return (
        <AppContext.Provider value={{
            state,
            updateUser,
            addCycle,
            updateCycle,
            updateDailyLog,
            resetData,
            logout,
            toggleTheme,
            currentTheme: isDark ? 'dark' : 'light'
        }}>
            {children}
        </AppContext.Provider>
    );
};

export const useApp = () => {
    const context = useContext(AppContext);
    if (context === undefined) {
        throw new Error('useApp must be used within an AppProvider');
    }
    return context;
};
