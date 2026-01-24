/**
 * Health Alert Card Component
 * Displays risk alerts in a soft, supportive manner.
 */

import React from 'react';
import { AlertTriangle, Heart } from 'lucide-react';
import type { RiskAlert } from '../utils/riskAnalyzer';

interface HealthAlertCardProps {
    alerts: RiskAlert[];
}

export const HealthAlertCard: React.FC<HealthAlertCardProps> = ({ alerts }) => {
    const hasAlerts = alerts.length > 0;

    return (
        <div className="mt-6 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-5 transition-colors">
            {/* Header */}
            <div className="flex items-center gap-2 mb-4">
                <AlertTriangle className="w-5 h-5 text-amber-500" />
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                    Health Alerts
                </h3>
            </div>

            {/* Content */}
            {hasAlerts ? (
                <div className="space-y-3">
                    {alerts.map((alert) => (
                        <div
                            key={alert.id}
                            className={`rounded-xl p-4 border ${alert.severity === 'high'
                                    ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
                                    : alert.severity === 'medium'
                                        ? 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800'
                                        : 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800'
                                }`}
                        >
                            <p className={`text-sm font-medium mb-1 ${alert.severity === 'high'
                                    ? 'text-red-800 dark:text-red-300'
                                    : alert.severity === 'medium'
                                        ? 'text-amber-800 dark:text-amber-300'
                                        : 'text-blue-800 dark:text-blue-300'
                                }`}>
                                {alert.message}
                            </p>
                            <p className={`text-xs ${alert.severity === 'high'
                                    ? 'text-red-600 dark:text-red-400'
                                    : alert.severity === 'medium'
                                        ? 'text-amber-600 dark:text-amber-400'
                                        : 'text-blue-600 dark:text-blue-400'
                                }`}>
                                {alert.suggestion}
                            </p>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="flex items-center gap-3 text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl p-4 border border-emerald-200 dark:border-emerald-800">
                    <Heart className="w-5 h-5 flex-shrink-0" />
                    <p className="text-sm font-medium">
                        No health risks detected 💚
                    </p>
                </div>
            )}
        </div>
    );
};
