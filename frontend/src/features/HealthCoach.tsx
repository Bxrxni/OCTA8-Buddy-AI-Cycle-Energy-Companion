import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';

interface Message {
    id: number;
    text: string;
    sender: 'user' | 'bot';
}


export const HealthCoach: React.FC = () => {
    const [messages, setMessages] = useState<Message[]>([
        { id: 1, text: "Hi! I'm Buddy, your personal health companion. How are you feeling today?", sender: 'bot' }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const { state } = useApp();

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(scrollToBottom, [messages, isLoading]);

    const handleSend = async () => {
        if (!input.trim() || isLoading) return;

        const userMsg: Message = { id: Date.now(), text: input, sender: 'user' };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setIsLoading(true);

        const today = new Date().toISOString().split('T')[0];
        const currentLog = state.logs[today] || {};

        // Extract basic context for the API
        // Detailed log history is fetched by the backend from the DB
        const mood = currentLog.mood?.level ? `${currentLog.mood.level}/5` : 'Unknown';
        const stress = currentLog.symptoms?.some(s => s.toLowerCase().includes('stress')) ? 'High' : 'Normal';
        // Phase is derived from cycle day but let's pass a simple string if available or calculate it
        // The backend `add_daily_log` stores phase, so `recent_logs` has it.
        // We can pass 'Unknown' and let backend figure it out from DB logs, 
        // but passing current UI state is helpful if not yet saved.
        // For now, let's keep it simple.
        const phase = 'Unknown'; // Backend can fetch from latest log

        try {
            // Call Backend API
            const response = await api.chat(state.user?.id || 1, userMsg.text, {
                mood,
                stress,
                phase
            });

            const botMsg: Message = { id: Date.now() + 1, text: response.response, sender: 'bot' };
            setMessages(prev => [...prev, botMsg]);
        } catch (error) {
            console.error('AI Error:', error);
            const errorMsg: Message = {
                id: Date.now() + 1,
                text: "I'm having trouble connecting to my brain right now. Please try again later.",
                sender: 'bot'
            };
            setMessages(prev => [...prev, errorMsg]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="h-[calc(100vh-140px)] flex flex-col bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden transition-colors">
            <div className="bg-gradient-to-r from-primary-600 to-secondary-600 p-6 flex items-center gap-4">
                <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center pt-1 backdrop-blur-sm">
                    <Bot className="w-7 h-7 text-white" />
                </div>
                <div>
                    <h1 className="text-xl font-bold text-white">Buddy</h1>
                    <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${isLoading ? 'bg-yellow-400 animate-bounce' : 'bg-green-400 animate-pulse'}`} />
                        <span className="text-primary-100 text-sm">{isLoading ? 'Thinking...' : 'Online'}</span>
                    </div>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50 dark:bg-slate-900 transition-colors">
                {messages.map(msg => (
                    <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`
                 max-w-[80%] p-4 rounded-2xl shadow-sm
                 ${msg.sender === 'user'
                                ? 'bg-primary-600 text-white rounded-tr-sm'
                                : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-100 dark:border-slate-700 rounded-tl-sm'
                            }
               `}>
                            <p>{msg.text}</p>
                            <span className="text-[10px] opacity-70 mt-1 block text-right">
                                {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                        </div>
                    </div>
                ))}
                {isLoading && (
                    <div className="flex justify-start">
                        <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl rounded-tl-sm shadow-sm border border-slate-100 dark:border-slate-700">
                            <div className="flex gap-1">
                                <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                            </div>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            <div className="p-4 bg-white dark:bg-slate-800 border-t border-slate-100 dark:border-slate-700 transition-colors">
                <div className="flex gap-2">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                        placeholder="Ask about your cycle, symptoms, or health..."
                        className="flex-1 px-4 py-3 rounded-full border border-slate-200 dark:border-slate-600 focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none bg-slate-50 dark:bg-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 transition-colors"
                    />
                    <button
                        onClick={handleSend}
                        disabled={!input.trim() || isLoading}
                        className="w-12 h-12 bg-primary-600 text-white rounded-full flex items-center justify-center hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md transform active:scale-95"
                    >
                        <Send className="w-5 h-5 ml-0.5" />
                    </button>
                </div>
            </div>
        </div>
    );
};
