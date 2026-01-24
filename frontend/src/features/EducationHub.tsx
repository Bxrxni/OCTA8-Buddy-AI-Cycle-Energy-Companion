import React, { useState, useEffect, useCallback } from 'react';
import {
    Wind,
    MessageCircle,
    CheckCircle2,
    Circle,
    Droplet,
    Music,
    Pen,
    Dumbbell,
    Sparkles,
    Flame
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';
import { getEmotionalSupport } from '../utils/emotionLogic';
import type { BreathingStep } from '../utils/emotionLogic';

interface SelfCareTask {
    id: string;
    label: string;
    icon: React.ElementType;
    emoji: string;
}

interface ProgressData {
    user_id: number;
    completed_tasks: string[];
    last_completed_date: string | null;
    streak_count: number;
    total_tasks: number;
}

const SELF_CARE_TASKS: SelfCareTask[] = [
    { id: 'write', label: 'Write down your thoughts', icon: Pen, emoji: '📝' },
    { id: 'water', label: 'Drink a glass of water', icon: Droplet, emoji: '💧' },
    { id: 'stretch', label: 'Stretch for 5 minutes', icon: Sparkles, emoji: '🧘‍♀️' },
    { id: 'music', label: 'Play your favorite song', icon: Music, emoji: '🎵' },
    { id: 'exercise', label: 'Do light exercise or walk', icon: Dumbbell, emoji: '💪' },
    { id: 'breathe', label: 'Take 3 deep breaths', icon: Wind, emoji: '🌬️' },
];

const USER_ID = 1; // In production, get from auth context
const API_BASE_URL = 'http://localhost:5000';

export const EducationHub: React.FC = () => {
    const { state } = useApp();
    const navigate = useNavigate();
    const [completedTasks, setCompletedTasks] = useState<Set<string>>(new Set());
    const [streakData, setStreakData] = useState<ProgressData | null>(null);
    const [activeBreathingStep, setActiveBreathingStep] = useState<number>(0);
    const [isBreathing, setIsBreathing] = useState(false);
    const [breathingExercise, setBreathingExercise] = useState<BreathingStep[]>([]);
    const [isSyncing, setIsSyncing] = useState(false);

    // Load progress from backend
    const loadProgress = useCallback(async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/api/user/progress?user_id=${USER_ID}`);
            if (response.ok) {
                const data = await response.json();
                setStreakData(data);

                // Check if it's today's data
                const today = new Date().toISOString().split('T')[0];
                if (data.last_completed_date === today && data.completed_tasks) {
                    setCompletedTasks(new Set(data.completed_tasks));
                } else {
                    // New day, reset tasks but keep streak
                    setCompletedTasks(new Set());
                }
            }
        } catch (error) {
            console.error('Error loading progress:', error);
            // Fallback to localStorage
            loadFromLocalStorage();
        }
    }, []);

    // Load from localStorage (fallback)
    const loadFromLocalStorage = () => {
        const today = new Date().toISOString().split('T')[0];
        const storageKey = `selfcare_${today}`;
        const saved = localStorage.getItem(storageKey);
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                setCompletedTasks(new Set(parsed));
            } catch (e) {
                console.error('Failed to parse saved tasks:', e);
            }
        }
    };

    // Save progress to backend
    const saveProgress = useCallback(async (tasks: Set<string>) => {
        if (isSyncing) return; // Prevent concurrent saves

        setIsSyncing(true);
        try {
            const response = await fetch(`${API_BASE_URL}/api/user/progress`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    user_id: USER_ID,
                    completed_tasks: [...tasks]
                })
            });

            if (response.ok) {
                const data = await response.json();
                setStreakData(data);
            }
        } catch (error) {
            console.error('Error saving progress:', error);
        } finally {
            setIsSyncing(false);
        }

        // Also save to localStorage as backup
        const today = new Date().toISOString().split('T')[0];
        const storageKey = `selfcare_${today}`;
        localStorage.setItem(storageKey, JSON.stringify([...tasks]));
    }, [isSyncing]);

    // Load breathing exercise
    useEffect(() => {
        try {
            const data = getEmotionalSupport({
                logs: state.logs,
                user: state.user,
                cycleDay: 1
            });
            setBreathingExercise(data.breathingExercise);
        } catch {
            setBreathingExercise([
                { step: 1, instruction: "Breathe in slowly through your nose", duration: "4 seconds" },
                { step: 2, instruction: "Hold your breath gently", duration: "4 seconds" },
                { step: 3, instruction: "Exhale slowly through your mouth", duration: "4 seconds" },
                { step: 4, instruction: "Hold empty and rest", duration: "4 seconds" },
            ]);
        }
    }, [state.logs, state.user]);

    // Load progress on mount
    useEffect(() => {
        loadProgress();
    }, [loadProgress]);

    // Breathing exercise timer
    useEffect(() => {
        if (!isBreathing || breathingExercise.length === 0) return;

        const timer = setInterval(() => {
            setActiveBreathingStep(prev => (prev + 1) % breathingExercise.length);
        }, 4000);

        return () => clearInterval(timer);
    }, [isBreathing, breathingExercise]);

    const toggleTask = (taskId: string) => {
        const newCompleted = new Set(completedTasks);
        if (newCompleted.has(taskId)) {
            newCompleted.delete(taskId);
        } else {
            newCompleted.add(taskId);
        }
        setCompletedTasks(newCompleted);

        // Save progress (debounced via state)
        saveProgress(newCompleted);
    };

    const toggleBreathing = () => {
        setIsBreathing(!isBreathing);
        setActiveBreathingStep(0);
    };

    const completionPercentage = Math.round((completedTasks.size / SELF_CARE_TASKS.length) * 100);

    return (
        <div className="space-y-6">
            {/* Header */}
            <header>
                <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
                    Emotional Support Center
                </h1>
                <p className="text-slate-600 dark:text-slate-400">
                    Take care of yourself, one step at a time 💜
                </p>
            </header>

            {/* Streak Card */}
            {streakData && streakData.streak_count > 0 && (
                <div className="bg-gradient-to-r from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 rounded-2xl p-6 border-2 border-orange-200 dark:border-orange-800">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="w-16 h-16 bg-gradient-to-br from-orange-400 to-red-500 rounded-full flex items-center justify-center">
                                <Flame className="w-8 h-8 text-white" />
                            </div>
                            <div>
                                <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
                                    {streakData.streak_count} Day Streak! 🔥
                                </h3>
                                <p className="text-sm text-slate-600 dark:text-slate-400">
                                    Keep it up! You're doing amazing.
                                </p>
                            </div>
                        </div>
                        <div className="text-right">
                            <div className="text-3xl font-bold text-orange-600 dark:text-orange-400">
                                {completedTasks.size}/{SELF_CARE_TASKS.length}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400">
                                Today's Progress
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Today's Self-Care Tasks */}
            <div className="bg-gradient-to-br from-pink-50 to-purple-50 dark:from-pink-900/20 dark:to-purple-900/20 rounded-3xl p-8 border border-pink-100 dark:border-pink-800">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                        Today's Self-Care Tasks
                    </h2>
                    {completedTasks.size > 0 && (
                        <div className="flex items-center gap-2">
                            <div className="text-sm font-medium text-slate-600 dark:text-slate-400">
                                {completedTasks.size} of {SELF_CARE_TASKS.length} done
                            </div>
                            <div className="w-16 h-16 relative">
                                <svg className="w-16 h-16 transform -rotate-90">
                                    <circle
                                        cx="32"
                                        cy="32"
                                        r="28"
                                        stroke="currentColor"
                                        strokeWidth="4"
                                        fill="none"
                                        className="text-slate-200 dark:text-slate-700"
                                    />
                                    <circle
                                        cx="32"
                                        cy="32"
                                        r="28"
                                        stroke="currentColor"
                                        strokeWidth="4"
                                        fill="none"
                                        strokeDasharray={`${2 * Math.PI * 28}`}
                                        strokeDashoffset={`${2 * Math.PI * 28 * (1 - completionPercentage / 100)}`}
                                        className="text-pink-500 transition-all duration-500"
                                    />
                                </svg>
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <span className="text-xs font-bold text-pink-600 dark:text-pink-400">
                                        {completionPercentage}%
                                    </span>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {SELF_CARE_TASKS.map((task) => {
                        const isCompleted = completedTasks.has(task.id);
                        return (
                            <button
                                key={task.id}
                                onClick={() => toggleTask(task.id)}
                                className={`flex items-center gap-4 p-5 rounded-2xl transition-all duration-300 hover:scale-105 ${isCompleted
                                        ? 'bg-pink-200 dark:bg-pink-800/40 border-2 border-pink-400 dark:border-pink-600'
                                        : 'bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 hover:border-pink-300 dark:hover:border-pink-700'
                                    }`}
                            >
                                <div className="flex-shrink-0">
                                    {isCompleted ? (
                                        <CheckCircle2 className="w-8 h-8 text-pink-600 dark:text-pink-400" />
                                    ) : (
                                        <Circle className="w-8 h-8 text-slate-400 dark:text-slate-600" />
                                    )}
                                </div>
                                <div className="flex-1 text-left">
                                    <div className="flex items-center gap-2">
                                        <span className="text-2xl">{task.emoji}</span>
                                        <span
                                            className={`font-medium ${isCompleted
                                                    ? 'text-pink-900 dark:text-pink-200 line-through'
                                                    : 'text-slate-900 dark:text-white'
                                                }`}
                                        >
                                            {task.label}
                                        </span>
                                    </div>
                                </div>
                            </button>
                        );
                    })}
                </div>

                {completedTasks.size === SELF_CARE_TASKS.length && (
                    <div className="mt-6 bg-gradient-to-r from-pink-400 to-purple-400 dark:from-pink-600 dark:to-purple-600 rounded-2xl p-6 text-center">
                        <p className="text-white text-xl font-bold mb-2">
                            🎉 Amazing! You've completed all your self-care tasks today! 🎉
                        </p>
                        <p className="text-white/90 text-sm">
                            You're taking such good care of yourself. Keep it up! 💖
                        </p>
                    </div>
                )}
            </div>

            {/* Breathing Exercise */}
            <div className="bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 rounded-3xl p-6 border border-blue-100 dark:border-blue-800">
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/40 rounded-full flex items-center justify-center">
                            <Wind className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                        </div>
                        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Breathing Exercise</h2>
                    </div>
                    <button
                        onClick={toggleBreathing}
                        className={`px-5 py-2 rounded-xl font-medium transition-all ${isBreathing
                                ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 hover:bg-red-200'
                                : 'bg-blue-600 text-white hover:bg-blue-700'
                            }`}
                    >
                        {isBreathing ? 'Stop' : 'Start'}
                    </button>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {breathingExercise.map((step: BreathingStep, idx: number) => (
                        <div
                            key={idx}
                            className={`p-4 rounded-xl transition-all duration-500 ${isBreathing && activeBreathingStep === idx
                                    ? 'bg-blue-200 dark:bg-blue-800 scale-105 shadow-lg'
                                    : 'bg-white/60 dark:bg-slate-800/60'
                                }`}
                        >
                            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400 mb-2">
                                {step.step}
                            </div>
                            <p className="text-sm text-slate-700 dark:text-slate-300 font-medium mb-1">
                                {step.instruction}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-500">
                                {step.duration}
                            </p>
                        </div>
                    ))}
                </div>
            </div>

            {/* Chat with Buddy Button */}
            <div className="flex justify-center pt-4">
                <button
                    onClick={() => navigate('/coach')}
                    className="flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-primary-600 to-secondary-500 text-white rounded-2xl font-semibold text-lg shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300"
                >
                    <MessageCircle className="w-6 h-6" />
                    Chat with Buddy
                </button>
            </div>
        </div>
    );
};
