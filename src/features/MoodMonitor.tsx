import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { format, subDays, addDays } from 'date-fns';
import { Sun, Battery, Smile, Frown, Meh, ChevronLeft, ChevronRight, Brain, Briefcase, Calendar } from 'lucide-react';
import { calculateStressAndWorkload } from '../utils/stressCalculations';
import { calculateCyclePhase } from '../utils/cyclePhase';

export const MoodMonitor: React.FC = () => {
    const { state, updateDailyLog } = useApp();
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [daysSincePeriod, setDaysSincePeriod] = useState<number | ''>(''); // New state for manual calculator

    const dateStr = format(selectedDate, 'yyyy-MM-dd');
    const currentLog = state.logs[dateStr] || {};

    // Generate chart data for last 7 days
    const chartData = Array.from({ length: 7 }).map((_, i) => {
        const d = subDays(new Date(), 6 - i);
        const dStr = format(d, 'yyyy-MM-dd');
        const log = state.logs[dStr];
        return {
            date: format(d, 'MMM d'),
            mood: log?.mood?.level || null,
            energy: log?.energy?.level || null,
        };
    });

    const handleMoodSelect = (level: 1 | 2 | 3 | 4 | 5) => {
        updateDailyLog(dateStr, { mood: { ...currentLog.mood, level, labels: currentLog.mood?.labels || [] } });
    };

    const handleEnergySelect = (level: 1 | 2 | 3 | 4 | 5) => {
        updateDailyLog(dateStr, { energy: { ...currentLog.energy, level } });
    };

    const prevDay = () => setSelectedDate(d => subDays(d, 1));
    const nextDay = () => setSelectedDate(d => addDays(d, 1));

    // Calculate metrics based on current log
    const moodLevel = currentLog.mood?.level || 0;
    const energyLevel = currentLog.energy?.level || 0;
    const { stressScore, workloadScore, workloadLabel } = calculateStressAndWorkload(moodLevel, energyLevel);

    // Calculate manual phase
    const manualPhase = daysSincePeriod === '' ? 'Unknown' : calculateCyclePhase(Number(daysSincePeriod));

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Mood Monitor</h1>
                <div className="flex items-center gap-4 bg-white dark:bg-slate-800 px-4 py-2 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700">
                    <button onClick={prevDay} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full transition-colors"><ChevronLeft className="w-5 h-5 text-slate-500 dark:text-slate-400" /></button>
                    <div className="text-slate-600 dark:text-slate-300 font-medium min-w-[140px] text-center">{format(selectedDate, 'MMMM d, yyyy')}</div>
                    <button onClick={nextDay} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full transition-colors"><ChevronRight className="w-5 h-5 text-slate-500 dark:text-slate-400" /></button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Mood Logger */}
                <div className="bg-gradient-to-br from-accent-50 to-white dark:from-accent-900/20 dark:to-slate-800 p-6 rounded-3xl shadow-sm border border-accent-100 dark:border-slate-700">
                    <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-2">
                        <Smile className="w-6 h-6 text-accent-500" /> How are you feeling?
                    </h2>

                    <div className="flex justify-between mb-8">
                        {[1, 2, 3, 4, 5].map((level) => (
                            <button
                                key={level}
                                onClick={() => handleMoodSelect(level as 1 | 2 | 3 | 4 | 5)}
                                className={`flex flex-col items-center gap-2 transition-all transform hover:scale-110
                   ${currentLog.mood?.level === level ? 'scale-110' : 'opacity-70 hover:opacity-100'}
                `}
                            >
                                <div className={`w-12 h-12 rounded-full flex items-center justify-center text-2xl shadow-sm
                  ${currentLog.mood?.level === level ? 'bg-accent-500 text-white shadow-accent-200 shadow-lg' : 'bg-white dark:bg-slate-700 text-slate-400 dark:text-slate-300'}
                `}>
                                    {level === 1 && <Frown />}
                                    {level === 2 && <Frown className="rotate-180" />}
                                    {level === 3 && <Meh />}
                                    {level === 4 && <Smile />}
                                    {level === 5 && <Sun />}
                                </div>
                                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                                    {['Awful', 'Bad', 'Okay', 'Good', 'Great'][level - 1]}
                                </span>
                            </button>
                        ))}
                    </div>

                    <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-4 flex items-center gap-2">
                        <Battery className="w-4 h-4 text-yellow-500" /> Energy Level
                    </h3>
                    <div className="flex gap-2">
                        {[1, 2, 3, 4, 5].map((level) => (
                            <button
                                key={level}
                                onClick={() => handleEnergySelect(level as 1 | 2 | 3 | 4 | 5)}
                                className={`flex-1 h-3 rounded-full transition-all
                  ${(currentLog.energy?.level || 0) >= level
                                        ? 'bg-yellow-400'
                                        : 'bg-slate-100 dark:bg-slate-700 hover:bg-yellow-100 dark:hover:bg-yellow-900/30'
                                    }
                `}
                                title={`Energy: ${level}/5`}
                            />
                        ))}
                    </div>
                </div>

                {/* Insights Panel */}
                <div className="space-y-6">
                    {/* Calculated Metrics */}
                    <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700">
                        <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-6">Daily Insights</h2>

                        <div className="grid grid-cols-2 gap-4">
                            {/* Stress Card */}
                            <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-2xl border border-red-100 dark:border-red-800/30">
                                <div className="flex items-center gap-2 mb-2">
                                    <Brain className="w-5 h-5 text-red-500" />
                                    <span className="text-sm font-medium text-red-700 dark:text-red-300">Stress Level</span>
                                </div>
                                <div className="flex items-end gap-2">
                                    <span className="text-3xl font-bold text-slate-900 dark:text-white">{stressScore}</span>
                                    <span className="text-sm text-slate-500 dark:text-slate-400 mb-1">/ 10</span>
                                </div>
                                <div className="w-full bg-white/50 h-2 rounded-full mt-2 overflow-hidden">
                                    <div
                                        className="h-full bg-red-500 transition-all duration-500"
                                        style={{ width: `${(stressScore / 10) * 100}%` }}
                                    />
                                </div>
                            </div>

                            {/* Workload Card */}
                            <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-2xl border border-blue-100 dark:border-blue-800/30">
                                <div className="flex items-center gap-2 mb-2">
                                    <Briefcase className="w-5 h-5 text-blue-500" />
                                    <span className="text-sm font-medium text-blue-700 dark:text-blue-300">Workload</span>
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-lg font-bold text-slate-900 dark:text-white truncate">{workloadLabel}</span>
                                    <span className="text-xs text-slate-500 dark:text-slate-400">Score: {workloadScore}/10</span>
                                </div>
                                <div className="w-full bg-white/50 h-2 rounded-full mt-2 overflow-hidden">
                                    <div
                                        className="h-full bg-blue-500 transition-all duration-500"
                                        style={{ width: `${(workloadScore / 10) * 100}%` }}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Cycle Phase Calculator (New) */}
                        <div className="bg-purple-50 dark:bg-purple-900/20 p-6 rounded-2xl border border-purple-100 dark:border-purple-800/30 mt-4">
                            <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                                <Calendar className="w-5 h-5 text-purple-600" /> Phase Calculator
                            </h3>
                            <div className="flex items-end gap-4">
                                <div className="flex-1">
                                    <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">
                                        Days since last period
                                    </label>
                                    <input
                                        type="number"
                                        min="1"
                                        max="35"
                                        value={daysSincePeriod}
                                        onChange={(e) => {
                                            const val = parseInt(e.target.value);
                                            if (isNaN(val)) setDaysSincePeriod('');
                                            else setDaysSincePeriod(Math.min(35, Math.max(1, val)));
                                        }}
                                        placeholder="1-35"
                                        className="w-full px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-purple-500 outline-none"
                                    />
                                </div>
                                <div className="flex-1">
                                    <div className="text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">Current Phase</div>
                                    <div className={`text-lg font-bold px-4 py-2 rounded-xl border
                                        ${manualPhase === 'Unknown'
                                            ? 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500'
                                            : 'bg-white dark:bg-slate-800 border-purple-200 dark:border-purple-700 text-purple-700 dark:text-purple-300'
                                        }
                                    `}>
                                        {manualPhase}
                                    </div>
                                </div>
                            </div>
                            <p className="text-xs text-slate-500 mt-2 ml-1">
                                Enter a value between 1 and 35 to see your estimated phase.
                            </p>
                        </div>
                    </div>

                    {/* Charts */}
                    <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700">
                        <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-6">Trends</h2>
                        <div className="h-64">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={chartData}>
                                    <defs>
                                        <linearGradient id="colorMood" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.1} />
                                            <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                                        </linearGradient>
                                        <linearGradient id="colorEnergy" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#eab308" stopOpacity={0.1} />
                                            <stop offset="95%" stopColor="#eab308" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                                    <YAxis hide domain={[0, 6]} />
                                    <Tooltip
                                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                    />
                                    <Area type="monotone" dataKey="mood" stroke="#8b5cf6" strokeWidth={3} fillOpacity={1} fill="url(#colorMood)" />
                                    <Area type="monotone" dataKey="energy" stroke="#eab308" strokeWidth={3} fillOpacity={1} fill="url(#colorEnergy)" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                        <div className="flex justify-center gap-6 mt-4">
                            <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                                <div className="w-3 h-3 rounded-full bg-primary-500" /> Mood
                            </div>
                            <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                                <div className="w-3 h-3 rounded-full bg-yellow-500" /> Energy
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
