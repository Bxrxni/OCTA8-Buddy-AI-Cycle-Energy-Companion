import React from 'react';
import { Heart, Coffee, Moon, AlertCircle, Info } from 'lucide-react';

interface IrregularCycleCareProps {
    reason: string;
}

export const IrregularCycleCare: React.FC<IrregularCycleCareProps> = ({ reason }) => {
    return (
        <div className="bg-orange-50 dark:bg-orange-900/10 border border-orange-100 dark:border-orange-900/20 rounded-3xl p-6 mt-8">
            <div className="flex items-start gap-4 mb-6">
                <div className="p-3 bg-orange-100 dark:bg-orange-900/30 rounded-full">
                    <AlertCircle className="w-6 h-6 text-orange-600 dark:text-orange-400" />
                </div>
                <div>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
                        Irregular Cycle Detected
                    </h3>
                    <p className="text-slate-600 dark:text-slate-400 text-sm">
                        {reason}. Don't worry, this is common and often temporary.
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-100 dark:border-slate-700">
                    <h4 className="font-bold text-green-700 dark:text-green-400 mb-3 flex items-center gap-2">
                        <Heart className="w-4 h-4" /> Do's (Lifestyle Tips)
                    </h4>
                    <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
                        <li className="flex items-start gap-2">
                            <span className="text-green-500">•</span> Hydrate well (Try Chaach or Coconut Water).
                        </li>
                        <li className="flex items-start gap-2">
                            <span className="text-green-500">•</span> Aim for 8 hours of sleep per night.
                        </li>
                        <li className="flex items-start gap-2">
                            <span className="text-green-500">•</span> Gentle yoga (Butterfly pose / Baddha Konasana).
                        </li>
                        <li className="flex items-start gap-2">
                            <span className="text-green-500">•</span> Eat iron-rich foods (Spinach, Jaggery/Gud).
                        </li>
                    </ul>
                </div>

                <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-100 dark:border-slate-700">
                    <h4 className="font-bold text-red-600 dark:text-red-400 mb-3 flex items-center gap-2">
                        <Coffee className="w-4 h-4" /> Avoid
                    </h4>
                    <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
                        <li className="flex items-start gap-2">
                            <span className="text-red-500">•</span> Excessive caffeine or sugary drinks.
                        </li>
                        <li className="flex items-start gap-2">
                            <span className="text-red-500">•</span> High-stress activities late at night.
                        </li>
                        <li className="flex items-start gap-2">
                            <span className="text-red-500">•</span> Skipping meals, especially breakfast.
                        </li>
                    </ul>
                </div>
            </div>

            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4 flex items-start gap-3">
                <Info className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                <div>
                    <h5 className="font-semibold text-blue-800 dark:text-blue-300 text-sm mb-1">When to consult a doctor?</h5>
                    <p className="text-xs text-blue-700 dark:text-blue-400">
                        If you miss 3+ periods in a row, have severe pain, or if your cycle is consistently shorter than 21 days or longer than 35 days.
                    </p>
                </div>
            </div>
        </div>
    );
};
