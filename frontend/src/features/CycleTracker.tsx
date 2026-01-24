import React, { useState } from 'react';
import { format } from 'date-fns';
import { useApp } from '../context/AppContext';
import { Calendar } from '../components/Calendar';
import { Droplets, Thermometer, CloudRain } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { calculateCycleDay } from '../utils/cycleCalculations';
import { isCycleIrregular } from '../utils/irregularityDetection';
import { analyzeRisk } from '../utils/riskAnalyzer';
import { IrregularCycleCare } from '../components/IrregularCycleCare';
import { HealthAlertCard } from '../components/HealthAlertCard';

export const CycleTracker: React.FC = () => {
    const { state, updateDailyLog } = useApp();
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDay, setSelectedDay] = useState<Date>(new Date());
    const navigate = useNavigate();

    const cycleDay = calculateCycleDay(state);

    // Check for irregular cycle
    const userCycleLength = state.user?.cycleLength || 28;
    const { isIrregular, reason } = isCycleIrregular(userCycleLength);

    // Analyze health risks based on user logs
    const healthAlerts = analyzeRisk(state.logs, state.user);

    const handleLogSymptom = (date: Date, symptom: string) => {
        const dateStr = format(date, 'yyyy-MM-dd');
        const existingLog = state.logs[dateStr] || {};
        const currentSymptoms = existingLog.symptoms || [];

        const newSymptoms = currentSymptoms.includes(symptom)
            ? currentSymptoms.filter(s => s !== symptom)
            : [...currentSymptoms, symptom];

        updateDailyLog(dateStr, { symptoms: newSymptoms });
    };

    const renderDayContent = (date: Date) => {
        const dateStr = format(date, 'yyyy-MM-dd');
        const log = state.logs[dateStr];

        if (!log) return null;

        return (
            <div className="flex flex-wrap gap-1">
                {log.symptoms?.includes('flow_heavy') && <div className="w-2 h-2 rounded-full bg-secondary-600" />}
                {log.symptoms?.includes('flow_medium') && <div className="w-2 h-2 rounded-full bg-secondary-400" />}
                {log.symptoms?.includes('flow_light') && <div className="w-2 h-2 rounded-full bg-secondary-300" />}
                {log.symptoms?.includes('cramps') && <div className="w-2 h-2 rounded-full bg-orange-400" />}
                {log.mood && <div className="w-2 h-2 rounded-full bg-accent-400" />}
            </div>
        );
    };

    const selectedDateStr = format(selectedDay, 'yyyy-MM-dd');
    const selectedLog = state.logs[selectedDateStr] || {};

    const toggleSymptom = (symptom: string) => handleLogSymptom(selectedDay, symptom);

    return (
        <div className="flex flex-col lg:flex-row gap-8 h-full">
            <div className="flex-1">
                <div className="mb-6">
                    <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Cycle Tracker</h1>
                    <p className="text-slate-600 dark:text-slate-400">Log your symptoms to get better predictions.</p>
                </div>
                <Calendar
                    currentDate={currentDate}
                    onDateChange={setCurrentDate}
                    onDayClick={setSelectedDay}
                    selectedDate={selectedDay}
                    renderDayContent={renderDayContent}
                />
            </div>

            <div className="w-full lg:w-96 bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 p-6 h-fit transition-colors">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                        {format(selectedDay, 'MMM d, yyyy')}
                    </h2>
                    <div className="text-xs font-medium text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-700 px-3 py-1 rounded-full">
                        Cycle Day {cycleDay}
                    </div>
                </div>

                <div className="space-y-8">
                    <div>
                        <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                            <Droplets className="w-4 h-4 text-secondary-500" /> Flow
                        </h3>
                        <div className="flex gap-3">
                            {['flow_spotting', 'flow_light', 'flow_medium', 'flow_heavy'].map(flow => (
                                <button
                                    key={flow}
                                    onClick={() => toggleSymptom(flow)}
                                    className={`w-10 h-10 rounded-full border-2 flex items-center justify-center transition-all
                           ${selectedLog.symptoms?.includes(flow)
                                            ? 'border-secondary-500 bg-secondary-100 dark:bg-secondary-900/30 text-secondary-600 dark:text-secondary-400'
                                            : 'border-slate-200 dark:border-slate-600 hover:border-secondary-300'
                                        }
                        `}
                                    title={flow.replace('flow_', '')}
                                >
                                    <div className={`rounded-full bg-current
                           ${flow === 'flow_spotting' ? 'w-1 h-1' : ''}
                           ${flow === 'flow_light' ? 'w-2 h-2' : ''}
                           ${flow === 'flow_medium' ? 'w-3 h-3' : ''}
                           ${flow === 'flow_heavy' ? 'w-4 h-4' : ''}
                        `} />
                                </button>
                            ))}
                        </div>
                    </div>

                    <div>
                        <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                            <Thermometer className="w-4 h-4 text-orange-500" /> Symptoms
                        </h3>
                        <div className="flex flex-wrap gap-2">
                            {[
                                { id: 'cramps', label: 'Cramps' },
                                { id: 'headache', label: 'Headache' },
                                { id: 'bloating', label: 'Bloating' },
                                { id: 'acne', label: 'Acne' },
                                { id: 'tender_breasts', label: 'Tender' },
                            ].map(sym => (
                                <button
                                    key={sym.id}
                                    onClick={() => toggleSymptom(sym.id)}
                                    className={`px-3 py-2 rounded-xl text-sm font-medium border transition-all
                           ${selectedLog.symptoms?.includes(sym.id)
                                            ? 'border-orange-200 dark:border-orange-700 bg-orange-50 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300'
                                            : 'border-slate-200 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-400'
                                        }
                        `}
                                >
                                    {sym.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div>
                        <button
                            onClick={() => navigate('/mood')}
                            className="w-full py-3 rounded-xl border border-dashed border-slate-300 dark:border-slate-600 text-slate-500 dark:text-slate-400 hover:border-accent-400 hover:text-accent-600 dark:hover:text-accent-400 transition-all flex items-center justify-center gap-2"
                        >
                            <CloudRain className="w-4 h-4" /> Log Mood & Energy
                        </button>
                    </div>
                </div>

                {/* Irregular Cycle Care (Condition Based) */}
                {isIrregular && reason && (
                    <IrregularCycleCare reason={reason} />
                )}

                {/* Health Alert Card */}
                <HealthAlertCard alerts={healthAlerts} />
            </div>
        </div>
    );
};
