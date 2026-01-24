import React, { useState, useEffect } from 'react';
import { Send, Bot, Trash2, AlertCircle } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { api } from '../services/api';

interface ChatProps {
    userId: string | number; // Updated to support UUID string
    currentMood: string;
    currentStress: string;
    currentPhase: string;
}

interface Message {
    sender: 'user' | 'ai';
    text: string;
}

export const Chat: React.FC<ChatProps> = ({ userId, currentMood, currentStress, currentPhase }) => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [clearing, setClearing] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);

    // Initial greeting message (only shown if no history)
    const initialMessage: Message = {
        sender: 'ai',
        text: `Hi! I'm Buddy. I see you're in your ${currentPhase} phase. How can I help you today?`
    };

    // Load History on Mount
    useEffect(() => {
        const loadHistory = async () => {
            if (!userId) return;
            try {
                // Convert to string to ensure UUID compatibility
                const uid = userId.toString();
                const history = await api.getBuddyChatHistory(uid);

                if (history && history.messages && history.messages.length > 0) {
                    // Map backend messages to UI format
                    const mappedMessages = history.messages.map((msg: any) => ({
                        sender: msg.role === 'user' ? 'user' : 'ai',
                        text: msg.message
                    }));
                    setMessages(mappedMessages);
                } else {
                    setMessages([initialMessage]);
                }
            } catch (error) {
                console.error("Failed to load history", error);
                setMessages([initialMessage]);
            }
        };

        loadHistory();
    }, [userId]);

    const handleSend = async () => {
        if (!input.trim()) return;

        const userMsg = input;
        setInput('');

        // inclusive optimistic update
        const newMessages = [...messages, { sender: 'user', text: userMsg } as Message];
        setMessages(newMessages);
        setLoading(true);

        const uid = userId.toString();

        try {
            // 1. Save User Message
            await api.saveBuddyChat(uid, 'user', userMsg);

            // 2. Get AI Response
            const response = await api.chat(uid, userMsg, {
                mood: currentMood,
                stress: currentStress,
                phase: currentPhase
            });

            const aiText = response.response;

            // 3. Save AI Message (Backend might do this, but explicit save ensures consistency if chat endpoint doesn't use the new table yet)
            // Note: Our modified backend /api/chat actually calls save_chat_message (legacy) and save_buddy_chat (new) ??
            // Let's check backend... backend /api/chat does NOT call save_buddy_chat yet.
            // So we must save it here OR update backend /api/chat. 
            // Updating backend /api/chat is better but for now let's save here to be safe or update backend.
            // Actually, I should update backend /api/chat to use save_buddy_chat too.
            // But looking at my plan, I only added /api/chat/save.
            // I will save it from frontend to be sure.

            await api.saveBuddyChat(uid, 'assistant', aiText);

            setMessages(prev => [...prev, { sender: 'ai', text: aiText }]);
        } catch (error) {
            setMessages(prev => [...prev, { sender: 'ai', text: "I'm having trouble connecting right now. Please try again." }]);
        } finally {
            setLoading(false);
        }
    };

    const handleClearHistory = async () => {
        setClearing(true);
        const uid = userId.toString();
        try {
            await api.clearBuddyChatHistory(uid);
            setMessages([initialMessage]);
            setShowConfirm(false);
        } catch (error) {
            console.error("Failed to clear history", error);
        } finally {
            setClearing(false);
        }
    };

    return (
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-purple-100 flex flex-col h-[500px] relative">
            {/* Header */}
            <div className="bg-gradient-to-r from-purple-600 to-pink-500 p-4 text-white flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Bot className="w-6 h-6" />
                    <h3 className="font-bold text-lg">Chat with Buddy</h3>
                </div>

                <button
                    onClick={() => setShowConfirm(true)}
                    className="p-2 hover:bg-white/20 rounded-full transition-colors"
                    title="Clear History"
                >
                    <Trash2 className="w-5 h-5" />
                </button>
            </div>

            {/* Confirmation Overlay */}
            {showConfirm && (
                <div className="absolute inset-0 bg-black/50 z-10 flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl p-6 max-w-xs w-full shadow-2xl transform scale-100 transition-all">
                        <div className="flex flex-col items-center text-center gap-4">
                            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center text-red-600">
                                <AlertCircle className="w-6 h-6" />
                            </div>
                            <h4 className="font-bold text-gray-800 text-lg">Clear History?</h4>
                            <p className="text-gray-600 text-sm">
                                This will permanently delete all your conversation history. This action cannot be undone.
                            </p>
                            <div className="flex gap-3 w-full mt-2">
                                <button
                                    onClick={() => setShowConfirm(false)}
                                    className="flex-1 py-2 px-4 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 font-medium"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleClearHistory}
                                    disabled={clearing}
                                    className="flex-1 py-2 px-4 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium"
                                >
                                    {clearing ? '...' : 'Delete'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 bg-gray-50 flex flex-col gap-3">
                {messages.map((msg, idx) => (
                    <div key={idx} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`
              max-w-[80%] p-3 rounded-2xl text-sm
              ${msg.sender === 'user'
                                ? 'bg-purple-600 text-white rounded-br-none'
                                : 'bg-white border border-gray-200 text-gray-800 rounded-bl-none shadow-sm'}
            `}>
                            <ReactMarkdown
                                components={{
                                    p: ({ node, ...props }: any) => <p className="mb-1 last:mb-0" {...props} />,
                                    strong: ({ node, ...props }: any) => <strong className="font-bold text-purple-800" {...props} />,
                                    ul: ({ node, ...props }: any) => <ul className="list-disc ml-4 mb-2" {...props} />,
                                    li: ({ node, ...props }: any) => <li className="mb-0.5" {...props} />
                                }}
                            >
                                {msg.text}
                            </ReactMarkdown>
                        </div>
                    </div>
                ))}
                {loading && (
                    <div className="flex justify-start">
                        <div className="bg-white border border-gray-200 p-3 rounded-2xl rounded-bl-none shadow-sm text-sm text-gray-500 italic">
                            Buddy is thinking...
                        </div>
                    </div>
                )}
            </div>

            {/* Input */}
            <div className="p-4 bg-white border-t border-gray-100 flex gap-2">
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                    placeholder="Type a message..."
                    className="flex-1 border border-gray-200 rounded-full px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
                <button
                    onClick={handleSend}
                    disabled={loading}
                    className="bg-purple-600 text-white p-2 rounded-full hover:bg-purple-700 disabled:opacity-50 transition-colors"
                >
                    <Send className="w-5 h-5" />
                </button>
            </div>
        </div>
    );
};
