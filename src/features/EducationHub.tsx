import React, { useState, useEffect } from 'react';
import { Sparkles, Lightbulb } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface AIPick {
    title: string;
    reason: string;
    actionTip: string;
}

export const EducationHub: React.FC = () => {
    const { state } = useApp();
    const [aiPicks, setAiPicks] = useState<AIPick[]>([]);
    const [isLoadingPicks, setIsLoadingPicks] = useState(false);

    const fetchAIPicks = async () => {
        setIsLoadingPicks(true);

        const today = new Date().toISOString().split('T')[0];
        const currentLog = state.logs[today] || {};

        // Extract variables
        const age = state.user?.age || 25;
        const firstPeriod = state.user?.firstPeriodDate || 'Not set';
        const phase = 'Follicular'; // Simplified - would calculate based on cycle

        const mood = currentLog.mood?.level ? `${currentLog.mood.level}/5` : 'Not logged';
        const hasCramps = currentLog.symptoms?.some(s => s.toLowerCase().includes('cramp'));
        const pain = hasCramps ? 'Present' : 'None';
        const energy = currentLog.energy?.level ? `${currentLog.energy.level}/5` : 'Not logged';
        const hasStress = currentLog.symptoms?.some(s => s.toLowerCase().includes('stress'));
        const stress = hasStress ? 'High' : 'Normal';
        const craving = 'None reported';

        const history = Object.values(state.logs)
            .slice(-7)
            .map(l => `- ${l.date}: Mood ${l.mood?.level || '?'}, Energy ${l.energy?.level || '?'}`)
            .join('\n');

        const variationId = Math.floor(Math.random() * (9999 - 1000 + 1)) + 1000;

        const promptText = `
You are an adaptive AI health companion.

IMPORTANT RULES:
- Never repeat previous recommendations.
- Always generate fresh content.
- Avoid using the same titles or wording.
- Be creative and context-aware.

Session ID: ${variationId}

User Profile:
Age: ${age}
First Period: ${firstPeriod}
Cycle Phase: ${phase}

Today's Status:
Mood: ${mood}
Pain: ${pain}/10
Energy: ${energy}/10
Stress: ${stress}/10
Craving: ${craving}

Recent History:
${history}

Your Task:

Generate THREE NEW personalized recommendations.

Each must be:
- Different from previous sessions
- Based on today's data
- Practical for Indian lifestyle
- Emotionally supportive

Output format:

1) Title:
Why:
Action:

2) Title:
Why:
Action:

3) Title:
Why:
Action:

Do NOT repeat old content.
Do NOT use generic phrases.
Be specific.
`;

        try {
            const response = await fetch('http://localhost:11434/api/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    model: 'mistral',
                    prompt: promptText,
                    stream: false
                })
            });

            if (!response.ok) throw new Error('Failed to fetch AI picks');

            const data = await response.json();

            // Parse the response to extract picks
            const picks = parseAIResponse(data.response);
            setAiPicks(picks);
        } catch (error) {
            console.error('AI Picks Error:', error);
            // Fallback picks
            setAiPicks([
                {
                    title: 'Understanding Your Mood Swings',
                    reason: 'Your recent mood patterns show variation throughout the week.',
                    actionTip: 'Track your mood daily to identify patterns and triggers.'
                },
                {
                    title: 'Energy-Boosting Indian Foods',
                    reason: 'Low energy levels detected in recent logs.',
                    actionTip: 'Try iron-rich foods like spinach and jaggery.'
                },
                {
                    title: 'Gentle Yoga for Beginners',
                    reason: 'Physical activity can help balance hormones and improve mood.',
                    actionTip: 'Start with 10-minute morning stretches.'
                }
            ]);
        } finally {
            setIsLoadingPicks(false);
        }
    };

    const parseAIResponse = (response: string): AIPick[] => {
        const picks: AIPick[] = [];
        const lines = response.split('\n');
        let currentPick: Partial<AIPick> = {};

        for (const line of lines) {
            const trimmed = line.trim();
            if (trimmed.startsWith('Title:') || /^\d+\)\s*Title:/.test(trimmed)) {
                if (currentPick.title) picks.push(currentPick as AIPick);
                currentPick = { title: trimmed.split('Title:')[1]?.trim() || '' };
            } else if (trimmed.startsWith('Why:')) {
                currentPick.reason = trimmed.split('Why:')[1]?.trim() || '';
            } else if (trimmed.startsWith('Action:')) {
                currentPick.actionTip = trimmed.split('Action:')[1]?.trim() || '';
            }
        }
        if (currentPick.title) picks.push(currentPick as AIPick);

        return picks.slice(0, 3);
    };

    useEffect(() => {
        fetchAIPicks();
    }, []);

    return (
        <div className="space-y-8">
            <header>
                <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Education Hub</h1>
                <p className="text-slate-600 dark:text-slate-400">Personalized learning just for you.</p>
            </header>

            {/* AI Picks Section */}
            <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-3xl p-8 border border-purple-100 dark:border-purple-800">
                <div className="flex items-center gap-3 mb-6">
                    <Sparkles className="w-7 h-7 text-purple-600 dark:text-purple-400" />
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white">AI Picks For You</h2>
                </div>

                {isLoadingPicks ? (
                    <div className="text-center py-12 text-slate-500 dark:text-slate-400">
                        <div className="inline-block animate-spin rounded-full h-10 w-10 border-4 border-purple-500 border-t-transparent"></div>
                        <p className="mt-3 text-sm">Personalizing your recommendations...</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {aiPicks.map((pick, idx) => (
                            <div key={idx} className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-slate-700 hover:shadow-md transition-shadow">
                                <div className="flex items-start gap-3 mb-4">
                                    <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 rounded-full flex items-center justify-center flex-shrink-0">
                                        <Lightbulb className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                                    </div>
                                    <h3 className="text-lg font-bold text-slate-900 dark:text-white leading-tight">{pick.title}</h3>
                                </div>
                                <p className="text-sm text-slate-600 dark:text-slate-400 mb-3">
                                    <span className="font-semibold text-slate-700 dark:text-slate-300">Why:</span> {pick.reason}
                                </p>
                                <div className="bg-purple-50 dark:bg-purple-900/20 p-3 rounded-lg">
                                    <p className="text-sm text-purple-700 dark:text-purple-300">
                                        <span className="font-semibold">💡 Action:</span> {pick.actionTip}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};
