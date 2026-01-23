import React from 'react';
import { useApp } from '../context/AppContext';
import { User, Calendar, Target, Trash2, Download, LogOut, FileText, File } from 'lucide-react';

export const Profile: React.FC = () => {
    const { state, resetData, logout } = useApp();
    const user = state.user;

    if (!user) return null;

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <header>
                <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Profile</h1>
                <p className="text-slate-600 dark:text-slate-400">Manage your account settings</p>
            </header>

            <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 p-8 transition-colors">
                <div className="flex items-center gap-6 mb-8">
                    <div className="w-24 h-24 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-full flex items-center justify-center">
                        <User className="w-12 h-12 text-white" />
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{user.name}</h2>
                        <p className="text-slate-500 dark:text-slate-400">{user.age} years old</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                        <div className="bg-slate-50 dark:bg-slate-700 p-4 rounded-xl">
                            <div className="flex items-center gap-3 mb-2">
                                <Calendar className="w-5 h-5 text-primary-500" />
                                <h3 className="font-semibold text-slate-900 dark:text-white">Cycle Info</h3>
                            </div>
                            <div className="space-y-2 text-sm">
                                <p className="text-slate-600 dark:text-slate-300">
                                    <span className="font-medium">Cycle Length:</span> {user.cycleLength} days
                                </p>
                                <p className="text-slate-600 dark:text-slate-300">
                                    <span className="font-medium">Period Length:</span> {user.periodLength} days
                                </p>
                            </div>
                        </div>

                        <div className="bg-slate-50 dark:bg-slate-700 p-4 rounded-xl">
                            <div className="flex items-center gap-3 mb-2">
                                <Target className="w-5 h-5 text-secondary-500" />
                                <h3 className="font-semibold text-slate-900 dark:text-white">Health Goals</h3>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {user.healthGoals.map(goal => (
                                    <span key={goal} className="px-3 py-1 bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 rounded-full text-xs font-medium">
                                        {goal.replace(/_/g, ' ')}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div className="bg-slate-50 dark:bg-slate-700 p-4 rounded-xl">
                            <h3 className="font-semibold text-slate-900 dark:text-white mb-3">Data Management</h3>
                            <div className="space-y-2">
                                <div className="grid grid-cols-2 gap-2">
                                    <a
                                        href="http://localhost:5000/api/export/pdf?user_id=1"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center justify-center gap-2 px-4 py-3 bg-red-100 dark:bg-red-900/40 hover:bg-red-200 dark:hover:bg-red-900/60 text-red-700 dark:text-red-300 rounded-xl font-medium transition-colors"
                                    >
                                        <FileText className="w-4 h-4" /> PDF
                                    </a>
                                    <a
                                        href="http://localhost:5000/api/export/doc?user_id=1"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center justify-center gap-2 px-4 py-3 bg-blue-100 dark:bg-blue-900/40 hover:bg-blue-200 dark:hover:bg-blue-900/60 text-blue-700 dark:text-blue-300 rounded-xl font-medium transition-colors"
                                    >
                                        <File className="w-4 h-4" /> DOCX
                                    </a>
                                </div>
                                <button
                                    onClick={logout}
                                    className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-slate-200 dark:bg-slate-600 hover:bg-slate-300 dark:hover:bg-slate-500 text-slate-700 dark:text-slate-200 rounded-xl font-medium transition-colors"
                                >
                                    <LogOut className="w-4 h-4" /> Logout
                                </button>
                                <button
                                    onClick={() => {
                                        if (window.confirm('Are you sure? This will delete all your data.')) {
                                            resetData();
                                        }
                                    }}
                                    className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/30 text-red-600 dark:text-red-400 rounded-xl font-medium transition-colors"
                                >
                                    <Trash2 className="w-4 h-4" /> Delete All Data
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
