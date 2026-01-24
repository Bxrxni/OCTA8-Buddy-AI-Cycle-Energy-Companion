import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import type { UserProfile } from '../types';
import { ArrowRight, Heart, Moon, Sparkles, Check, Calendar } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';
import { supabase } from '../lib/supabase';

const GOALS_OPTIONS = [
    { id: 'track_cycle', label: 'Track my cycle', icon: Calendar },
    { id: 'manage_mood', label: 'Manage mood swings', icon: Sparkles },
    { id: 'improve_sleep', label: 'Improve sleep quality', icon: Moon },
    { id: 'understand_body', label: 'Understand my body', icon: Heart },
];

export const ProfileWizard: React.FC = () => {
    const { updateUser } = useApp();
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState<Partial<UserProfile>>({
        healthGoals: [],
        dietaryRestrictions: [],
        themePreference: 'system'
    });
    const [loading, setLoading] = useState(false);

    const handleNext = async () => {
        setStep(prev => prev + 1);
    };

    const handleBack = () => setStep(prev => prev - 1);

    const handleSubmit = async () => {
        if (formData.name && formData.age && formData.cycleLength && formData.periodLength) {
            setLoading(true);

            // 1. Update Local State (Immediate Feedback)
            // DEFERRED: We now update context ONLY after getting the ID, or as fallback.
            // updateUser(formData as UserProfile);

            // 2. Persist to Backend (Auth/Signup API)
            try {
                const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

                // Use a default dummy password since we removed the password field
                const dummyPassword = "default_guest_password";

                const response = await fetch(`${API_URL}/api/auth/signup`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        username: formData.name, // using name as username for simplicity
                        password: dummyPassword,
                        name: formData.name
                    }),
                });

                const data = await response.json();

                if (response.ok) {
                    console.log('✅ User registered in backend:', data);
                    if (data.user_id) {
                        localStorage.setItem('userId', data.user_id.toString());
                        localStorage.setItem('username', formData.name!);

                        // UPDATE CONTEXT WITH ID FROM BACKEND
                        updateUser({
                            ...formData as UserProfile,
                            id: data.user_id
                        });
                    } else {
                        // Fallback
                        updateUser(formData as UserProfile);
                    }
                } else {
                    // If user already exists, try logging in to get the ID
                    console.warn('⚠️ Registration failed (likely exists), attempting login...');

                    const loginResp = await fetch(`${API_URL}/api/auth/login`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            username: formData.name,
                            password: dummyPassword
                        }),
                    });

                    const loginData = await loginResp.json();
                    if (loginResp.ok) {
                        console.log('✅ Logged in existing user:', loginData);
                        localStorage.setItem('userId', loginData.user_id.toString());
                        localStorage.setItem('username', formData.name!);

                        // UPDATE CONTEXT WITH ID FROM LOGIN
                        updateUser({
                            ...formData as UserProfile,
                            id: loginData.user_id
                        });
                    } else {
                        console.error('❌ Failed to sync with backend:', loginData);
                        // Fallback so user isn't stuck
                        updateUser(formData as UserProfile);
                    }
                }

            } catch (err) {
                console.error('❌ Backend connection failed:', err);
                // We don't block the user, as local state is already updated
                updateUser(formData as UserProfile);
            }

            setLoading(false);
        }
    };

    const toggleGoal = (goalId: string) => {
        setFormData(prev => {
            const goals = prev.healthGoals || [];
            if (goals.includes(goalId)) {
                return { ...prev, healthGoals: goals.filter(g => g !== goalId) };
            }
            return { ...prev, healthGoals: [...goals, goalId] };
        });
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-50 dark:from-slate-900 dark:to-slate-900 flex items-center justify-center p-4 transition-colors relative">
            <div className="absolute top-4 right-4 animate-fade-in">
                <ThemeToggle />
            </div>
            <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-xl p-8 w-full max-w-lg relative overflow-hidden transition-colors">
                {/* Progress Bar */}
                <div className="absolute top-0 left-0 w-full h-2 bg-slate-100 dark:bg-slate-700">
                    <div
                        className="h-full bg-gradient-to-r from-primary-500 to-secondary-500 transition-all duration-500"
                        style={{ width: `${(step / 3) * 100}%` }}
                    />
                </div>

                <div className="mt-6">
                    {step === 1 && (
                        <div className="space-y-6 animate-fade-in">
                            <div className="text-center">
                                <div className="w-16 h-16 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <Sparkles className="w-8 h-8 text-primary-600 dark:text-primary-400" />
                                </div>
                                <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Welcome to OCTA8</h2>
                                <p className="text-slate-600 dark:text-slate-400">Let's get to know you better to personalize your experience.</p>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">What should we call you?</label>
                                    <input
                                        type="text"
                                        className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-600 focus:border-primary-500 focus:ring-2 focus:ring-primary-200 dark:bg-slate-700 dark:text-white outline-none transition-all"
                                        placeholder="Your name (e.g., Riya)"
                                        value={formData.name || ''}
                                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">How old are you?</label>
                                    <input
                                        type="number"
                                        className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-600 focus:border-primary-500 focus:ring-2 focus:ring-primary-200 dark:bg-slate-700 dark:text-white outline-none transition-all"
                                        placeholder="Age"
                                        value={formData.age || ''}
                                        onChange={e => setFormData({ ...formData, age: Number(e.target.value) })}
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {step === 2 && (
                        <div className="space-y-6 animate-fade-in">
                            <div className="text-center">
                                <div className="w-16 h-16 bg-secondary-100 dark:bg-secondary-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <Calendar className="w-8 h-8 text-secondary-600 dark:text-secondary-400" />
                                </div>
                                <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Cycle Details</h2>
                                <p className="text-slate-600 dark:text-slate-400">These help us predict your phases accurately.</p>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Average Cycle Length</label>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">The number of days between periods (usually 28)</p>
                                    <input
                                        type="number"
                                        className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-600 focus:border-secondary-500 focus:ring-2 focus:ring-secondary-200 dark:bg-slate-700 dark:text-white outline-none transition-all"
                                        placeholder="28"
                                        value={formData.cycleLength || ''}
                                        onChange={e => setFormData({ ...formData, cycleLength: Number(e.target.value) })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Period Duration</label>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">How many days does bleeding last? (usually 5)</p>
                                    <input
                                        type="number"
                                        className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-600 focus:border-secondary-500 focus:ring-2 focus:ring-secondary-200 dark:bg-slate-700 dark:text-white outline-none transition-all"
                                        placeholder="5"
                                        value={formData.periodLength || ''}
                                        onChange={e => setFormData({ ...formData, periodLength: Number(e.target.value) })}
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {step === 3 && (
                        <div className="space-y-6 animate-fade-in">
                            <div className="text-center">
                                <div className="w-16 h-16 bg-accent-100 dark:bg-accent-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <Heart className="w-8 h-8 text-accent-600 dark:text-accent-400" />
                                </div>
                                <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Your Goals</h2>
                                <p className="text-slate-600 dark:text-slate-400">What brings you to CycleSync?</p>
                            </div>

                            <div className="grid grid-cols-1 gap-3">
                                {GOALS_OPTIONS.map(goal => (
                                    <button
                                        key={goal.id}
                                        onClick={() => toggleGoal(goal.id)}
                                        className={`flex items-center gap-4 p-4 rounded-xl border-2 transition-all text-left
                      ${(formData.healthGoals || []).includes(goal.id)
                                                ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 text-primary-900 dark:text-primary-100'
                                                : 'border-slate-100 dark:border-slate-700 hover:border-slate-200 dark:hover:border-slate-600 text-slate-600 dark:text-slate-300'
                                            }
                    `}
                                    >
                                        <div className={`
                      w-10 h-10 rounded-full flex items-center justify-center
                      ${(formData.healthGoals || []).includes(goal.id) ? 'bg-primary-200 dark:bg-primary-800' : 'bg-slate-100 dark:bg-slate-700'}
                    `}>
                                            <goal.icon className="w-5 h-5" />
                                        </div>
                                        <span className="font-medium">{goal.label}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                <div className="flex justify-between items-center mt-10">
                    {step > 1 ? (
                        <button
                            onClick={handleBack}
                            disabled={loading}
                            className="px-6 py-2 text-slate-600 dark:text-slate-400 font-medium hover:text-slate-900 dark:hover:text-white transition-colors disabled:opacity-50"
                        >
                            Back
                        </button>
                    ) : (
                        <div></div>
                    )}

                    {step < 3 ? (
                        <button
                            onClick={handleNext}
                            disabled={step === 1 ? (!formData.name || !formData.age) : (!formData.cycleLength || !formData.periodLength) || loading}
                            className="flex items-center gap-2 bg-primary-600 text-white px-8 py-3 rounded-full font-medium hover:bg-primary-700 dark:bg-primary-500 dark:hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-primary-500/20"
                        >
                            {loading ? 'Checking...' : 'Next'} <ArrowRight className="w-4 h-4" />
                        </button>
                    ) : (
                        <button
                            onClick={handleSubmit}
                            disabled={loading}
                            className="flex items-center gap-2 bg-gradient-to-r from-primary-600 to-secondary-600 text-white px-8 py-3 rounded-full font-medium hover:opacity-90 transition-all shadow-lg hover:shadow-primary-500/30 disabled:opacity-50"
                        >
                            {loading ? 'Saving...' : 'Get Started'} <Check className="w-4 h-4" />
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};
