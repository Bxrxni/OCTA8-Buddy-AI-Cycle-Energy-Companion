import React, { useState } from 'react';
import { Heart, Star, Sparkles, CheckCircle, HelpCircle } from 'lucide-react';

export const FirstPeriod: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'learn' | 'kit' | 'qa'>('learn');

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <header className="bg-gradient-to-r from-pink-400 to-rose-400 rounded-3xl p-8 text-white shadow-lg text-center">
                <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
                    <Sparkles className="w-8 h-8 text-white" />
                </div>
                <h1 className="text-3xl font-bold mb-2">My First Period Guide</h1>
                <p className="text-pink-100 max-w-lg mx-auto">It's a big change, but you've got this! Let's explore what's happening to your amazing body.</p>
            </header>

            <div className="flex justify-center gap-4">
                {[
                    { id: 'learn', label: 'What\'s Happening?', icon: Heart },
                    { id: 'kit', label: 'My Period Kit', icon: Star },
                    { id: 'qa', label: 'Common Questions', icon: HelpCircle },
                ].map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as 'learn' | 'kit' | 'qa')}
                        className={`flex items-center gap-2 px-6 py-3 rounded-full font-medium transition-all
               ${activeTab === tab.id
                                ? 'bg-rose-500 text-white shadow-md transform scale-105'
                                : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-rose-50 dark:hover:bg-slate-700'
                            }
             `}
                    >
                        <tab.icon className="w-4 h-4" /> {tab.label}
                    </button>
                ))}
            </div>

            <div className="bg-white dark:bg-slate-800 rounded-3xl p-8 shadow-sm border border-slate-100 dark:border-slate-700 min-h-[400px] transition-colors">
                {activeTab === 'learn' && (
                    <div className="space-y-6 animate-fade-in">
                        <div className="flex gap-6 items-start">
                            <div className="bg-rose-100 dark:bg-rose-900/30 p-4 rounded-2xl">
                                <img src="https://api.iconify.design/noto:uterus.svg" alt="Uterus" className="w-16 h-16" />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2">The Monthly Cycle</h3>
                                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                                    Every month, your body prepares for a potential baby. It builds a soft, cushiony lining in your uterus (like a cozy nest).
                                    If there's no baby to take care of, your body doesn't need the nest anymore, so it sheds the lining. That's your period!
                                </p>
                            </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8">
                            <div className="bg-slate-50 dark:bg-slate-700 p-6 rounded-2xl">
                                <h4 className="font-bold text-rose-500 dark:text-rose-400 mb-2">Signs it's coming</h4>
                                <ul className="space-y-2 text-slate-600 dark:text-slate-300 text-sm">
                                    <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-rose-400" /> Breast tenderness</li>
                                    <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-rose-400" /> Mood swings</li>
                                    <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-rose-400" /> Pimples</li>
                                    <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-rose-400" /> Cramps (belly ache)</li>
                                </ul>
                            </div>
                            <div className="bg-slate-50 dark:bg-slate-700 p-6 rounded-2xl">
                                <h4 className="font-bold text-rose-500 dark:text-rose-400 mb-2">What is normal?</h4>
                                <ul className="space-y-2 text-slate-600 dark:text-slate-300 text-sm">
                                    <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-rose-400" /> Use 3-6 pads/tampons a day</li>
                                    <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-rose-400" /> Lasts 3 to 7 days</li>
                                    <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-rose-400" /> Red, brown, or pink color</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'kit' && (
                    <div className="animate-fade-in">
                        <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-6">Build Your Emergency Kit</h3>
                        <p className="text-slate-600 dark:text-slate-400 mb-8">Keep these in a small pouch in your school bag so you're always prepared!</p>

                        <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                            {[
                                { name: 'Pads / Tampons', desc: 'At least 2-3', icon: '🩹' },
                                { name: 'Fresh Underwear', desc: 'Just in case!', icon: '🩲' },
                                { name: 'Pain Relief', desc: 'Ask parents first', icon: '💊' },
                                { name: 'Chocolate', desc: 'For mood boost', icon: '🍫' },
                                { name: 'Wet Wipes', desc: 'To feel fresh', icon: '✨' },
                                { name: 'Heat Patch', desc: 'For cramps', icon: '🔥' },
                            ].map(item => (
                                <div key={item.name} className="border-2 border-slate-100 dark:border-slate-600 rounded-2xl p-4 hover:border-rose-200 dark:hover:border-rose-700 transition-colors cursor-pointer group">
                                    <div className="text-4xl mb-3 group-hover:scale-110 transition-transform duration-300">{item.icon}</div>
                                    <h4 className="font-bold text-slate-800 dark:text-white">{item.name}</h4>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">{item.desc}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {activeTab === 'qa' && (
                    <div className="space-y-4 animate-fade-in">
                        {[
                            { q: 'Will everyone know?', a: 'No! Unless you tell them. Pads and tampons are designed to be invisible.' },
                            { q: 'Can I play sports?', a: 'Absolutely! Exercise actually helps with cramps. Just wear protection you trust.' },
                            { q: 'Does it hurt?', a: 'It can be uncomfortable (cramps), but it shouldn\'t be agonizing. Heat and rest help.' },
                            { q: 'What if I leak?', a: 'It happens to everyone! Tie a sweater around your waist and ask a friend or nurse for help.' },
                        ].map((qa, i) => (
                            <div key={i} className="bg-slate-50 dark:bg-slate-700 rounded-xl p-6">
                                <h4 className="font-bold text-slate-900 dark:text-white mb-2 flex gap-3">
                                    <span className="bg-rose-500 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs flex-shrink-0">Q</span>
                                    {qa.q}
                                </h4>
                                <p className="text-slate-600 dark:text-slate-400 pl-9">{qa.a}</p>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};
