import { INITIAL_STATE } from '../types';
import type { AppState } from '../types';

const STORAGE_KEY = 'cyclesync_data_v1';

export const storage = {
    get: (): AppState => {
        try {
            const data = localStorage.getItem(STORAGE_KEY);
            return data ? JSON.parse(data) : INITIAL_STATE;
        } catch (error) {
            console.error('Error reading from localStorage', error);
            return INITIAL_STATE;
        }
    },

    set: (data: AppState): void => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        } catch (error) {
            console.error('Error writing to localStorage', error);
        }
    },

    clear: (): void => {
        localStorage.removeItem(STORAGE_KEY);
    }
};
