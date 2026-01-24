import React, { useState } from 'react';
import { Heart, Sparkles, Send } from 'lucide-react';
import {
    getFirstPeriodSupportPackage,
    getAvailableEmotions,
    type FirstPeriodContext
} from '../utils/firstPeriodLogic';

interface SupportMessage {
    id: number;
    text: string;
    timestamp: Date;
}

export const FirstPeriodSupport: React.FC = () => {
    const [messages, setMessages] = useState<SupportMessage[]>([]);
    const [selectedEmotion, setSelectedEmotion] = useState<FirstPeriodContext['emotion']>('scared');
    const [isLoading, setIsLoading] = useState(false);

    const emotions = getAvailableEmotions();

    const handleGetSupport = () => {
        setIsLoading(true);

        // Simulate a gentle delay (like someone is writing to you)
        setTimeout(() => {
            const supportPackage = getFirstPeriodSupportPackage(selectedEmotion);

            // Build the message combining all parts
            let fullMessage = supportPackage.main.message;

            if (supportPackage.comfort) {
                fullMessage += ` ${supportPackage.comfort}`;
            }

            if (supportPackage.padGuidance) {
                fullMessage += ` ${supportPackage.padGuidance}`;
            }

            if (supportPackage.foodSuggestion) {
                fullMessage += ` ${supportPackage.foodSuggestion}`;
            }

            const newMessage: SupportMessage = {
                id: Date.now(),
                text: fullMessage,
                timestamp: new Date()
            };

            setMessages(prev => [...prev, newMessage]);
            setIsLoading(false);
        }, 1200);
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            {/* Header Card */}
            <header className="bg-gradient-to-r from-pink-400 via-rose-400 to-pink-500 rounded-3xl p-8 text-white shadow-lg text-center relative overflow-hidden">
                <div className="absolute inset-0 bg-white/10 backdrop-blur-sm"></div>
                <div className="relative z-10">
                    <div className="w-20 h-20 bg-white/30 rounded-full flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
                        <Heart className="w-10 h-10 text-white animate-pulse" />
                    </div>
                    <h1 className="text-3xl font-bold mb-3">You Are Safe 💗</h1>
                    <p className="text-pink-50 max-w-2xl mx-auto text-lg leading-relaxed">
                        Hey there, sweet girl. If you're here because you just got your first period and you're feeling scared or confused,
                        take a deep breath. I'm here for you, like a big sister. You're going to be okay.
                    </p>
                </div>
            </header>

            {/* Main Support Card */}
            <div className="bg-white dark:bg-slate-800 rounded-3xl p-8 shadow-sm border border-slate-100 dark:border-slate-700 transition-colors">
                <div className="space-y-6">
                    {/* Emotion Selector */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">
                            How are you feeling right now?
                        </label>
                        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                            {emotions.map((emotion) => (
                                <button
                                    key={emotion.value}
                                    onClick={() => setSelectedEmotion(emotion.value)}
                                    className={`
                                        p-4 rounded-2xl border-2 transition-all duration-200 text-center
                                        ${selectedEmotion === emotion.value
                                            ? 'border-rose-500 bg-rose-50 dark:bg-rose-900/30 shadow-md transform scale-105'
                                            : 'border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 hover:border-rose-300 dark:hover:border-rose-600'
                                        }
                                    `}
                                >
                                    <div className="text-3xl mb-2">{emotion.emoji}</div>
                                    <div className={`text-sm font-medium ${selectedEmotion === emotion.value
                                        ? 'text-rose-700 dark:text-rose-300'
                                        : 'text-slate-600 dark:text-slate-400'
                                        }`}>
                                        {emotion.label}
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Talk to Big Sister Button */}
                    <div className="text-center pt-4">
                        <button
                            onClick={handleGetSupport}
                            disabled={isLoading}
                            className="
                                inline-flex items-center gap-3 px-8 py-4 
                                bg-gradient-to-r from-rose-500 to-pink-500 
                                text-white font-semibold rounded-full 
                                shadow-lg hover:shadow-xl 
                                hover:from-rose-600 hover:to-pink-600 
                                disabled:opacity-50 disabled:cursor-not-allowed
                                transition-all duration-300 
                                transform hover:scale-105 active:scale-95
                            "
                        >
                            <Heart className="w-5 h-5" />
                            Talk to Big Sister
                            <Send className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Messages Display */}
                    {messages.length > 0 && (
                        <div className="mt-8 space-y-4 pt-6 border-t border-slate-200 dark:border-slate-700">
                            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400 mb-4">
                                <Sparkles className="w-5 h-5 text-rose-400" />
                                <span className="text-sm font-medium">Messages from your Big Sister</span>
                            </div>

                            {messages.map((msg) => (
                                <div
                                    key={msg.id}
                                    className="bg-gradient-to-br from-pink-50 to-rose-50 dark:from-pink-900/20 dark:to-rose-900/20 rounded-2xl p-6 border border-pink-100 dark:border-pink-800 shadow-sm animate-fade-in"
                                >
                                    <div className="flex gap-4">
                                        <div className="flex-shrink-0 w-10 h-10 bg-rose-400 rounded-full flex items-center justify-center">
                                            <Heart className="w-6 h-6 text-white" />
                                        </div>
                                        <div className="flex-1">
                                            <p className="text-slate-700 dark:text-slate-200 leading-relaxed text-base">
                                                {msg.text}
                                            </p>
                                            <span className="text-xs text-slate-400 dark:text-slate-500 mt-2 block">
                                                {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            ))}

                            {isLoading && (
                                <div className="bg-gradient-to-br from-pink-50 to-rose-50 dark:from-pink-900/20 dark:to-rose-900/20 rounded-2xl p-6 border border-pink-100 dark:border-pink-800">
                                    <div className="flex gap-4 items-center">
                                        <div className="flex-shrink-0 w-10 h-10 bg-rose-400 rounded-full flex items-center justify-center">
                                            <Heart className="w-6 h-6 text-white animate-pulse" />
                                        </div>
                                        <div className="flex gap-1">
                                            <span className="w-2 h-2 bg-rose-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                            <span className="w-2 h-2 bg-rose-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                            <span className="w-2 h-2 bg-rose-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Initial Helpful Info */}
                    {messages.length === 0 && !isLoading && (
                        <div className="mt-8 bg-slate-50 dark:bg-slate-700 rounded-2xl p-6">
                            <h3 className="text-lg font-semibold text-slate-800 dark:text-white mb-3 flex items-center gap-2">
                                <Sparkles className="w-5 h-5 text-rose-400" />
                                Before we start...
                            </h3>
                            <div className="space-y-3 text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
                                <p>💗 <strong>You are completely safe.</strong> Nothing bad is happening to you.</p>
                                <p>💗 <strong>This is natural.</strong> Your body is healthy and working exactly as it should.</p>
                                <p>💗 <strong>You're not alone.</strong> Every woman you know has experienced this.</p>
                                <p>💗 <strong>It will pass.</strong> This usually lasts just a few days.</p>
                            </div>
                            <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-600">
                                <p className="text-xs text-slate-500 dark:text-slate-400 italic">
                                    Select how you're feeling above, then click the button to talk to me. I'm here for you. 💕
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Emergency Note */}
            <div className="bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 rounded-2xl p-6 text-center">
                <p className="text-slate-700 dark:text-slate-300 text-sm">
                    <strong className="text-rose-600 dark:text-rose-400">Important:</strong> If you're experiencing severe pain or very heavy bleeding
                    (soaking through a pad in an hour), please tell a trusted adult right away. 💕
                </p>
            </div>
        </div>
    );
};
