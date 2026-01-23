import React from 'react';
import { Phone, Heart, Shield } from 'lucide-react';

export const CrisisSupport: React.FC = () => {
    return (
        <div className="max-w-3xl mx-auto space-y-8">
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800/30 rounded-3xl p-8 text-center">
                <div className="w-16 h-16 bg-red-100 dark:bg-red-900/40 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
                    <Heart className="w-8 h-8 text-red-600 dark:text-red-400" />
                </div>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">You are not alone.</h1>
                <p className="text-slate-600 dark:text-slate-400 max-w-lg mx-auto">
                    If you are in immediate danger or experiencing a medical emergency, please call your local emergency services immediately.
                </p>
                <button className="mt-6 bg-red-600 text-white px-8 py-3 rounded-full font-bold hover:bg-red-700 transition-colors shadow-lg shadow-red-200 dark:shadow-red-900/30 flex items-center gap-2 mx-auto">
                    <Phone className="w-5 h-5" /> Call Emergency (911/112)
                </button>
            </div>

            {/* National Women Helpline Section */}
            <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 p-8 rounded-3xl border border-purple-100 dark:border-purple-800/30 shadow-sm text-center">
                <div className="w-16 h-16 bg-white dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
                    <Shield className="w-8 h-8 text-purple-600 dark:text-purple-400" />
                </div>

                <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">
                    National Women Helpline – 181
                </h2>
                <div className="inline-block bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 px-4 py-1 rounded-full text-sm font-medium mb-6">
                    24×7 • Free • Confidential
                </div>

                <p className="text-slate-600 dark:text-slate-300 max-w-xl mx-auto mb-8 leading-relaxed">
                    If you are feeling high stress, fearful, or experiencing emotional pain, please respond calmly and remember that support is available. We encourage you to seek real human support.
                </p>

                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <a href="tel:181" className="bg-purple-600 hover:bg-purple-700 text-white px-8 py-3 rounded-xl font-bold transition-all shadow-lg shadow-purple-200 dark:shadow-purple-900/30 flex items-center justify-center gap-2">
                        <Phone className="w-5 h-5" /> Call 181 Now
                    </a>
                </div>

                <p className="mt-6 text-xs text-slate-500 dark:text-slate-400">
                    *This helpline provides support for women in distress.
                </p>
            </div>

            <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm">
                <h3 className="font-bold text-slate-900 dark:text-white mb-4">Calming Exercise: 4-7-8 Breathing</h3>
                <div className="bg-slate-50 dark:bg-slate-700 rounded-xl p-6 flex flex-col items-center">
                    <div className="w-32 h-32 rounded-full border-4 border-primary-200 dark:border-primary-700 flex items-center justify-center relative mb-4">
                        <div className="absolute inset-0 bg-primary-100 dark:bg-primary-900/50 rounded-full animate-ping opacity-20" />
                        <span className="text-2xl font-bold text-primary-600 dark:text-primary-400">Breathe</span>
                    </div>
                    <p className="text-center text-slate-600 dark:text-slate-400 text-sm">Inhale for 4s • Hold for 7s • Exhale for 8s</p>
                </div>
            </div>
        </div>
    );
};
