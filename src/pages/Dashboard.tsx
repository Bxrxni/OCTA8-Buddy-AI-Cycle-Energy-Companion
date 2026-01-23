import React from 'react';
import { useApp } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';
import { Smile, Utensils, Heart, ArrowRight } from 'lucide-react';
import { format } from 'date-fns';
import { calculateCycleDay, getCyclePhase } from '../utils/cycleCalculations';

export const Dashboard: React.FC = () => {
    const { state } = useApp();
    const navigate = useNavigate();
    const userName = state.user?.name || 'Friend';

    // Calculate cycle day dynamically
    const cycleDay = calculateCycleDay(state);
    const phase = getCyclePhase(cycleDay);

    return (
        <div className="space-y-8">
            <header className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
                        Good {new Date().getHours() < 12 ? 'morning' : 'afternoon'}, {userName}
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
            <div className="bg-gradient-to-r from-primary-600 to-secondary-600 rounded-3xl p-8 text-white shadow-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/3 blur-2xl" />

                <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-8">
                    <div>
                        <div className="inline-block px-3 py-1 bg-white/20 rounded-full text-sm font-medium backdrop-blur-md mb-4">
                            Day {cycleDay} • {phase}
                        </div>
                        <h2 className="text-4xl font-bold mb-4">You're glowing today! ✨</h2>
                        <p className="text-primary-100 max-w-md mb-6">
                            Estrogen is peaking, giving you a boost in energy and confidence. Great time for social activities!
                        </p>
                        <button
                            onClick={() => navigate('/cycle')}
                            className="bg-white text-primary-700 px-6 py-2 rounded-full font-bold hover:bg-slate-50 transition-colors shadow-lg"
                        >
                            Log Symptoms
                        </button>
                    </div>

                    <div className="w-32 h-32 rounded-full border-4 border-white/30 flex items-center justify-center relative">
                        <div className="text-center">
                            <span className="block text-3xl font-bold">{cycleDay}</span>
                            <span className="text-xs opacity-80">Cycle Day</span>
                        </div>
                        {/* Progress Ring Mock */}
                        <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 100 100">
                            <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" strokeWidth="8" className="text-white/10" />
                            <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" strokeWidth="8" strokeDasharray="289" strokeDashoffset="180" className="text-white" strokeLinecap="round" />
                        </svg>
                    </div>
                </div>
            </div>

            {/* Quick Actions Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div
                    onClick={() => navigate('/mood')}
                    className="bg-white dark:bg-slate-800 p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 cursor-pointer hover:shadow-md transition-all group"
                >
                    <div className="w-12 h-12 bg-accent-100 dark:bg-accent-900/30 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                        <Smile className="w-6 h-6 text-accent-600 dark:text-accent-400" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-1">Log Mood</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">How are you feeling?</p>
                    <div className="flex items-center text-accent-600 dark:text-accent-400 text-sm font-medium">
                        Track now <ArrowRight className="w-4 h-4 ml-1" />
                    </div>
                </div>

                <div
                    onClick={() => navigate('/nutrition')}
                    className="bg-white dark:bg-slate-800 p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 cursor-pointer hover:shadow-md transition-all group"
                >
                    <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                        <Utensils className="w-6 h-6 text-green-600 dark:text-green-400" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-1">Nutrition Guide</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">Foods for Ovulatory Phase</p>
                    <div className="flex items-center text-green-600 dark:text-green-400 text-sm font-medium">
                        See recipes <ArrowRight className="w-4 h-4 ml-1" />
                    </div>
                </div>

                <div
                    onClick={() => navigate('/coach')}
                    className="bg-white dark:bg-slate-800 p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 cursor-pointer hover:shadow-md transition-all group"
                >
                    <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                        <Heart className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-1">Ask Buddy</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">Get personalized advice</p>
                    <div className="flex items-center text-purple-600 dark:text-purple-400 text-sm font-medium">
                        Chat now <ArrowRight className="w-4 h-4 ml-1" />
                    </div>
                </div>
            </div>
        </div>
    );
};
