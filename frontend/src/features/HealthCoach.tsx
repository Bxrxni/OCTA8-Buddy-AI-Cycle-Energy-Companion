
import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, Trash2, AlertTriangle, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import type { ChatMessage } from '../services/api';
import { getFallbackMessage } from '../utils/chatFallbacks';
import { format } from 'date-fns';

interface Message {
    id: number;
    text: string;
    sender: 'user' | 'bot';
}


export const HealthCoach: React.FC = () => {
    const { state } = useApp();
    const userName = state.user?.name || '';
    const userId = state.user?.id || 1;

    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isLoadingHistory, setIsLoadingHistory] = useState(true);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Initial message constant
    const getWelcomeMessage = (): Message => ({
        id: Date.now(),
        text: `Hi${userName ? ' ' + userName : ''}! I'm Buddy, your personal health companion. How are you feeling today?`,
        sender: 'bot'
    });

    // Load messages from localStorage and backend on mount
    useEffect(() => {
        const loadChatHistory = async () => {
            try {
                // 1. Try loading from localStorage first (instant)
                const storageKey = `chat_history_${userId}`;
                const stored = localStorage.getItem(storageKey);

                if (stored) {
                    try {
                        const parsed = JSON.parse(stored);
                        setMessages(parsed);
                    } catch (e) {
                        console.error('Failed to parse stored messages:', e);
                    }
                }

                // 2. Load from backend (authoritative source)
                const response = await api.getChatHistory(userId);

                if (response.messages && response.messages.length > 0) {
                    // Convert backend format to UI format
                    const backendMessages: Message[] = response.messages.map((msg: ChatMessage) => ({
                        id: msg.id,
                        text: msg.message,
                        sender: msg.sender as 'user' | 'bot'
                    }));

                    setMessages(backendMessages);
                    // Update localStorage with backend data
                    localStorage.setItem(storageKey, JSON.stringify(backendMessages));
                } else if (!stored) {
                    // First time user - show welcome message
                    const welcomeMsg = getWelcomeMessage();
                    setMessages([welcomeMsg]);
                    localStorage.setItem(storageKey, JSON.stringify([welcomeMsg]));
                }
            } catch (error) {
                console.error('Failed to load chat history:', error);
                // Fallback to welcome message
                const welcomeMsg = getWelcomeMessage();
                setMessages([welcomeMsg]);
            } finally {
                setIsLoadingHistory(false);
            }
        };

        loadChatHistory();
    }, [userId, userName]);

    // Save to localStorage whenever messages change
    useEffect(() => {
        if (!isLoadingHistory && messages.length > 0) {
            const storageKey = `chat_history_${userId}`;
            localStorage.setItem(storageKey, JSON.stringify(messages));
        }
    }, [messages, userId, isLoadingHistory]);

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

        // Get current context
        const today = format(new Date(), 'yyyy-MM-dd');
        const currentLog = state.logs[today] || {};

        // Enhanced context
        const mood = currentLog.mood?.level ? `${currentLog.mood.level}/5` : 'Unknown';
        // const energy = currentLog.energy?.level ? `${currentLog.energy.level}/5` : 'Unknown';
        const stress = currentLog.symptoms?.some(s => s.toLowerCase().includes('stress')) ? 'High' : 'Normal';

        // Calculate phase from cycle info (simplified)
        const phase = currentLog.symptoms?.includes('period') ? 'Menstrual' : 'Unknown';

        try {
            // Call backend API with enhanced context
            const response = await api.chat(userId.toString(), userMsg.text, {
                mood,
                stress,
                phase,
                user_name: userName
            });

            const botMsg: Message = { id: Date.now() + 1, text: response.response, sender: 'bot' };
            setMessages(prev => [...prev, botMsg]);
        } catch (error) {
            console.error('AI Error:', error);
            // Use empathetic fallback instead of technical error
            const fallbackText = getFallbackMessage({
                mood,
                stress,
                phase,
                userName
            });

            const errorMsg: Message = {
                id: Date.now() + 1,
                text: fallbackText,
                sender: 'bot'
            };
            setMessages(prev => [...prev, errorMsg]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleDeleteChat = async () => {
        setIsDeleting(true);
        try {
            // 1. Clear Backend
            await api.clearBuddyChatHistory(userId.toString());

            // 2. Clear Local Storage
            localStorage.removeItem(`chat_history_${userId}`);

            // 3. Reset State
            setMessages([getWelcomeMessage()]);
            setShowDeleteConfirm(false);

            // Optional toast or feedback could go here
            console.log("Chat cleared successfully");
        } catch (error) {
            console.error("Failed to delete chat:", error);
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <div className="h-[calc(100vh-140px)] flex flex-col bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden transition-colors relative">

            {/* Header */}
            <div className="bg-gradient-to-r from-primary-600 to-secondary-600 p-6 flex items-center justify-between">
                <div className="flex items-center gap-4">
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

                {/* Delete Button */}
                <button
                    onClick={() => setShowDeleteConfirm(true)}
                    className="p-2 bg-white/10 hover:bg-white/20 text-white rounded-full transition-colors"
                    title="Clear Chat History"
                >
                    <Trash2 className="w-5 h-5" />
                </button>
            </div>

            {/* Confirmation Modal */}
            {showDeleteConfirm && (
                <div className="absolute inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
                    <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-2xl max-w-sm w-full border border-slate-200 dark:border-slate-700">
                        <div className="flex flex-col items-center text-center gap-4">
                            <div className="w-12 h-12 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-full flex items-center justify-center">
                                <AlertTriangle className="w-6 h-6" />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Clear Chat History?</h3>
                                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                                    Are you sure you want to delete all messages? This action cannot be undone.
                                </p>
                            </div>
                            <div className="flex gap-3 w-full mt-2">
                                <button
                                    onClick={() => setShowDeleteConfirm(false)}
                                    disabled={isDeleting}
                                    className="flex-1 px-4 py-2 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl font-medium hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleDeleteChat}
                                    disabled={isDeleting}
                                    className="flex-1 px-4 py-2 bg-red-600 text-white rounded-xl font-medium hover:bg-red-700 transition-colors flex items-center justify-center gap-2"
                                >
                                    {isDeleting ? 'Deleting...' : 'Delete'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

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
