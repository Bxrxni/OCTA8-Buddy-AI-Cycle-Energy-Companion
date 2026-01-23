import React from 'react';
import { useApp } from '../context/AppContext';
import { Moon, Sun } from 'lucide-react';

export const ThemeToggle: React.FC<{ className?: string }> = ({ className = '' }) => {
    const { toggleTheme, currentTheme } = useApp();

    const handleClick = () => {
        console.log('🔘 Toggle clicked! Current theme:', currentTheme);
        toggleTheme();
    };

    return (
        <button
            onClick={handleClick}
            className={`p-3 rounded-full transition-all duration-300 shadow-md ${currentTheme === 'dark'
                ? 'bg-slate-700 text-yellow-400 hover:bg-slate-600'
                : 'bg-white text-slate-700 hover:bg-slate-50'
                } ${className}`}
            aria-label="Toggle theme"
        >
            {currentTheme === 'dark' ? (
                <Moon className="w-5 h-5 fill-current" />
            ) : (
                <Sun className="w-5 h-5 fill-current" />
            )}
        </button>
    );
};
