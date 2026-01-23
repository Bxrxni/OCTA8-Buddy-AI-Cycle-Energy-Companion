import React, { useState } from 'react';
import { Send, Bot, User } from 'lucide-react';
import { api } from '../services/api';

interface ChatProps {
    userId: number;
    currentMood: string;
    currentStress: string;
    currentPhase: string;
}

interface Message {
    sender: 'user' | 'ai';
    text: string;
}

export const Chat: React.FC<ChatProps> = ({ userId, currentMood, currentStress, currentPhase }) => {
    const [messages, setMessages] = useState<Message[]>([
        { sender: 'ai', text: `Hi! I'm Buddy. I see you're in your ${currentPhase} phase. How can I help you today?` }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSend = async () => {
        if (!input.trim()) return;

        const userMsg = input;
        setInput('');
        setMessages(prev => [...prev, { sender: 'user', text: userMsg }]);
        setLoading(true);

        try {
            const response = await api.chat(userId, userMsg, {
                mood: currentMood,
                stress: currentStress,
                phase: currentPhase
            });

            setMessages(prev => [...prev, { sender: 'ai', text: response.response }]);
        } catch (error) {
            setMessages(prev => [...prev, { sender: 'ai', text: "I'm having trouble connecting right now. Please try again." }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-purple-100 flex flex-col h-[500px]">
            {/* Header */}
            <div className="bg-gradient-to-r from-purple-600 to-pink-500 p-4 text-white flex items-center gap-2">
                <Bot className="w-6 h-6" />
                <h3 className="font-bold text-lg">Chat with Buddy</h3>
            </div>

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
                            {msg.text}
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
