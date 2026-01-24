import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';
import { Smile, Utensils, Heart, ArrowRight } from 'lucide-react';
import { format } from 'date-fns';
import { getCycleInfo } from '../utils/cycleLogic';

export const Dashboard: React.FC = () => {
    const { state } = useApp();
    const navigate = useNavigate();
    const userName = state.user?.name || 'Friend';

    // Controlled cycle day input (1-28)
    const [cycleDay, setCycleDay] = useState<number>(1);
    const [inputValue, setInputValue] = useState<string>('1');

    // Get cycle info based on current day
    const cycleInfo = getCycleInfo(cycleDay);

    // Handle input change
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setInputValue(value);

        // Parse and validate
        if (value === '') {
            return; // Allow empty for typing
        }

        const num = parseInt(value, 10);
        if (!isNaN(num) && num >= 1 && num <= 28) {
            setCycleDay(num);
        }
    };

    // Handle blur - reset to valid value if empty
    const handleBlur = () => {
        if (inputValue === '' || parseInt(inputValue) < 1) {
            setInputValue('1');
            setCycleDay(1);
        } else if (parseInt(inputValue) > 28) {
            setInputValue('28');
            setCycleDay(28);
        }
    };

    // Sync input value with cycleDay
    useEffect(() => {
        setInputValue(cycleDay.toString());
    }, [cycleDay]);

    return (
        <div className="space-y-8 animate-fade-in">
            {/* Header */}
            <header className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
                        Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'}, {userName}
                    </h1>
                    <p className="text-slate-600 dark:text-slate-400 mt-2">
                        Ready to sync with your body today?
                    </p>
                </div>
                <div className="text-right hidden md:block">
                    <p className="text-2xl font-bold text-primary-600 dark:text-primary-400">{format(new Date(), 'EEEE')}</p>
                    <p className="text-slate-500 dark:text-slate-400">{format(new Date(), 'MMMM d')}</p>
                </div>
            </header>

            {/* Hero Card - Cycle Status */}
            <div className={`bg-gradient-to-r ${cycleInfo.color} rounded-3xl p-8 text-white shadow-xl relative overflow-hidden transition-all duration-500`}>
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/3 blur-2xl" />

                <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-8">
                    <div className="flex-1">
                        {/* Cycle Day Input */}
                        <div className="flex items-center gap-4 mb-4">
                            <div className="bg-white/20 backdrop-blur-md rounded-xl px-4 py-2 flex items-center gap-3">
                                <label htmlFor="cycleDay" className="text-sm font-medium">
                                    Cycle Day:
                                </label>
                                <input
                                    id="cycleDay"
                                    type="number"
                                    min="1"
                                    max="28"
                                    value={inputValue}
                                    onChange={handleInputChange}
                                    onBlur={handleBlur}
                                    className="w-16 px-3 py-1 rounded-lg bg-white text-slate-900 font-bold text-center focus:outline-none focus:ring-2 focus:ring-white/50"
                                />
                                <span className="text-sm opacity-80">/ 28</span>
                            </div>
                            <span className="bg-white/20 px-3 py-1 rounded-full text-sm font-medium backdrop-blur-sm">
                                {cycleInfo.phase}
                            </span>
                        </div>

                        {/* Dynamic Title & Message */}
                        <h2 className="text-4xl font-bold mb-4 flex items-center gap-3">
                            {cycleInfo.title} <span className="text-5xl">{cycleInfo.emoji}</span>
                        </h2>
                        <p className="text-white/90 max-w-lg mb-6 text-lg">
                            {cycleInfo.message}
                        </p>

                        <button
                            onClick={() => navigate('/cycle')}
                            className="bg-white text-slate-800 px-6 py-3 rounded-full font-bold hover:bg-slate-50 transition-all shadow-lg active:scale-95"
                        >
                            Log Symptoms
                        </button>
                    </div>

                    {/* Cycle Day Circle */}
                    <div className="w-36 h-36 rounded-full border-4 border-white/30 flex items-center justify-center relative flex-shrink-0 bg-white/10 backdrop-blur-sm">
                        <div className="text-center">
                            <span className="block text-4xl font-bold">{cycleDay}</span>
                            <span className="text-sm opacity-80">of 28</span>
                        </div>
                        {/* Progress Ring */}
                        <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 100 100">
                            <circle cx="50" cy="50" r="44" fill="none" stroke="currentColor" strokeWidth="6" className="text-white/20" />
                            <circle
                                cx="50"
                                cy="50"
                                r="44"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="6"
                                strokeDasharray={276}
                                strokeDashoffset={276 - (276 * (cycleDay / 28))}
                                className="text-white transition-all duration-500 ease-out"
                                strokeLinecap="round"
                            />
                        </svg>
                    </div>
                </div>
            </div>

            {/* Quick Actions Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div
                    onClick={() => navigate('/mood')}
                    className="bg-white dark:bg-slate-800 p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 cursor-pointer hover:shadow-md transition-all group hover:-translate-y-1"
                >
                    <div className="w-12 h-12 bg-accent-100 dark:bg-accent-900/30 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                        <Smile className="w-6 h-6 text-accent-600 dark:text-accent-400" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-1">Log Mood</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">How are you feeling?</p>
                    <div className="flex items-center text-accent-600 dark:text-accent-400 text-sm font-medium">
                        Track now <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                    </div>
                </div>

                <div
                    onClick={() => navigate('/nutrition')}
                    className="bg-white dark:bg-slate-800 p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 cursor-pointer hover:shadow-md transition-all group hover:-translate-y-1"
                >
                    <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                        <Utensils className="w-6 h-6 text-green-600 dark:text-green-400" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-1">Nutrition Guide</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">Foods for {cycleInfo.phase}</p>
                    <div className="flex items-center text-green-600 dark:text-green-400 text-sm font-medium">
                        See recipes <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                    </div>
                </div>

                <div
                    onClick={() => navigate('/coach')}
                    className="bg-white dark:bg-slate-800 p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 cursor-pointer hover:shadow-md transition-all group hover:-translate-y-1"
                >
                    <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                        <Heart className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-1">Ask Buddy</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">Get personalized advice</p>
                    <div className="flex items-center text-purple-600 dark:text-purple-400 text-sm font-medium">
                        Chat now <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                    </div>
                </div>
            </div>
        </div>
    );
};
