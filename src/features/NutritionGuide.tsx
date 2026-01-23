import React, { useState } from 'react';
import { Utensils, AlertCircle, CheckCircle, ChefHat, X, Clock, Flame } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { calculateCycleDay, getCyclePhase } from '../utils/cycleCalculations';

const PHASES = {
    MENSTRUAL: 'Menstrual Phase',
    FOLLICULAR: 'Follicular Phase',
    OVULATORY: 'Ovulatory Phase',
    LUTEAL: 'Luteal Phase'
};

const RECOMMENDATIONS = {
    [PHASES.MENSTRUAL]: {
        focus: 'Iron-rich & warming foods',
        foods: ['Spinach', 'Red meat', 'Lentils', 'Dark chocolate', 'Ginger tea'],
        avoid: ['Caffeine', 'Salty foods', 'Cold/Raw foods'],
        description: 'Your energy is lowest. Focus on restorative foods that replenish iron and reduce inflammation.',
        recipe: {
            name: 'Warm Spinach & Moong Dal Khichdi',
            time: '20 mins',
            description: 'Warm, iron-rich, and easy to digest using common Indian ingredients. Perfect for menstrual days.',
            ingredients: [
                '1/2 cup Yellow Moong Dal (washed)',
                '1/2 cup Rice',
                '2 cups Spinach (chopped)',
                '1 tsp Cumin seeds (Jeera)',
                '1/2 tsp Turmeric powder',
                '1 tbsp Ghee',
                'Ginger (grated)'
            ],
            steps: [
                'Heat ghee in a pressure cooker/pot. Add cumin and ginger.',
                'Add spinach and sauté for 1 minute.',
                'Add washed dal, rice, turmeric, salt, and 3 cups of water.',
                'Pressure cook for 2 whistles (or boil until soft/mushy).',
                'Serve hot with a dollop of ghee.'
            ],
            benefits: [
                'Spinach: High in Iron to replenish blood loss',
                'Moong Dal: Easy to digest protein',
                'Ghee & Ginger: Warmth & anti-inflammatory'
            ]
        }
    },
    [PHASES.FOLLICULAR]: {
        focus: 'Fresh, light & vibrant foods',
        foods: ['Fermented foods', 'Avocado', 'Oats', 'Citrus', 'Salmon'],
        avoid: ['Heavy meals', 'Excess sugar'],
        description: 'Energy is rising. Support estrogen production with healthy fats and fermented foods.',
        recipe: {
            name: 'Moong Dal Chilla & Avocado',
            time: '15 mins',
            description: 'Protein-packed savory pancakes with healthy fats.',
            ingredients: [
                '1 cup Moong Dal (soaked & ground)',
                '1/2 Avocado (sliced)',
                'Green chilies & coriander',
                'Salt & turmeric'
            ],
            steps: [
                'Mix ground dal with spices to form a batter.',
                'Spread on a hot pan like a dosa.',
                'Cook both sides with minimal oil.',
                'Serve with avocado slices.'
            ],
            benefits: [
                'Moong Dal: Good plant protein',
                'Avocado: Hormone-supporting healthy fats'
            ]
        }
    },
    [PHASES.OVULATORY]: {
        focus: 'Detoxifying & energy-sustaining',
        foods: ['Quinoa', 'Berries', 'Leafy greens', 'Flax seeds', 'Cruciferous veg'],
        avoid: ['Processed foods', 'Alcohol'],
        description: 'Peak energy. High fiber foods help eliminate excess estrogen.',
        recipe: {
            name: 'Quinoa & Chickpea Salad',
            time: '15 mins',
            description: 'Fiber-rich salad to keep energy stable.',
            ingredients: [
                '1 cup Quinoa (cooked)',
                '1/2 cup Chickpeas (boiled)',
                'Cucumber & Pomegranate',
                'Lemon juice & flax seeds'
            ],
            steps: [
                'Toss cooked quinoa and chickpeas.',
                'Add veggies and pomegranate.',
                'Drizzle lemon juice and sprinkle flax seeds.',
                'Mix well and serve fresh.'
            ],
            benefits: [
                'Fiber: Helps eliminate excess estrogen',
                'Chickpeas: Sustained energy'
            ]
        }
    },
    [PHASES.LUTEAL]: {
        focus: 'Magnesium-rich & mood-balancing',
        foods: ['Sweet potato', 'Brown rice', 'Bananas', 'Pumpkin seeds', 'Turkey'],
        avoid: ['Caffeine', 'Sugar', 'Salty snacks'],
        description: 'Prepare for menstruation. Complex carbs help stabilize serotonin and reduce cravings.',
        recipe: {
            name: 'Sweet Potato Chaat',
            time: '20 mins',
            description: 'Comforting complex carbs to fight PMS cravings.',
            ingredients: [
                '2 Sweet Potatoes (boiled & cubed)',
                'Chaat masala & roasted cumin powder',
                'Lemon juice',
                'Drizzle of tamarind chutney'
            ],
            steps: [
                'Pan-roast boiled sweet potatoes purely until golden.',
                'Toss with chaat masala and cumin.',
                'Squeeze lemon and add chutney.',
                'Enjoy warm.'
            ],
            benefits: [
                'Sweet Potato: Complex carbs for mood',
                'Magnesium: Reduces PMS symptoms'
            ]
        }
    }
};

export const NutritionGuide: React.FC = () => {
    const { state } = useApp();
    const [selectedRecipe, setSelectedRecipe] = useState<any>(null);

    // Calculate real phase
    const cycleDay = calculateCycleDay(state);
    const currentPhase = getCyclePhase(cycleDay);

    // Fallback to Menstrual if something goes wrong, though getCyclePhase handles it
    const recs = RECOMMENDATIONS[currentPhase] || RECOMMENDATIONS[PHASES.MENSTRUAL];

    return (
        <div className="space-y-6">
            <header className="mb-8">
                <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Nutrition Guide</h1>
                <p className="text-slate-600 dark:text-slate-400">Eat in sync with your cycle to optimize energy and mood.</p>
            </header>

            <div className="bg-gradient-to-r from-primary-600 to-secondary-600 rounded-3xl p-8 text-white shadow-lg mb-8">
                <div className="flex items-start justify-between">
                    <div>
                        <span className="bg-white/20 px-3 py-1 rounded-full text-sm font-medium backdrop-blur-sm mb-4 inline-block">
                            Current Phase • Day {cycleDay}
                        </span>
                        <h2 className="text-3xl font-bold mb-2">{currentPhase}</h2>
                        <p className="text-primary-100 max-w-xl">{recs.description}</p>
                    </div>
                    <Utensils className="w-24 h-24 text-white/20" />
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
                    <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                        <CheckCircle className="w-5 h-5 text-green-500" /> Foods to Eat
                    </h3>
                    <ul className="space-y-3">
                        {recs.foods.map(food => (
                            <li key={food} className="flex items-center gap-3 p-3 rounded-xl bg-green-50 dark:bg-green-900/20 text-green-800 dark:text-green-300">
                                <div className="w-2 h-2 rounded-full bg-green-500" />
                                {food}
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
                    <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                        <AlertCircle className="w-5 h-5 text-red-500" /> Foods to Limit
                    </h3>
                    <ul className="space-y-3">
                        {recs.avoid.map(food => (
                            <li key={food} className="flex items-center gap-3 p-3 rounded-xl bg-red-50 dark:bg-red-900/20 text-red-800 dark:text-red-300">
                                <div className="w-2 h-2 rounded-full bg-red-500" />
                                {food}
                            </li>
                        ))}
                    </ul>
                </div>
            </div>

            {/* Recipe Card */}
            <div className="bg-orange-50 dark:bg-orange-900/20 p-6 rounded-2xl border border-orange-100 dark:border-orange-800/30">
                <h3 className="text-lg font-bold text-orange-900 dark:text-orange-300 mb-4 flex items-center gap-2">
                    <ChefHat className="w-5 h-5 text-orange-600 dark:text-orange-400" /> Recipe of the Phase
                </h3>
                <div className="flex gap-4 items-start">
                    <div className="w-24 h-24 bg-orange-200 dark:bg-orange-800/30 rounded-xl flex items-center justify-center flex-shrink-0 text-3xl">
                        🍲
                    </div>
                    <div className="flex-1">
                        <h4 className="font-bold text-orange-900 dark:text-orange-200 mb-1">{recs.recipe.name}</h4>
                        <p className="text-sm text-orange-800 dark:text-orange-300 mb-3">{recs.recipe.description}</p>
                        <div className="flex items-center gap-4 text-sm text-orange-700 dark:text-orange-400 mb-3">
                            <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> {recs.recipe.time}</span>
                            <span className="flex items-center gap-1"><Flame className="w-4 h-4" /> Easy</span>
                        </div>
                        <button
                            onClick={() => setSelectedRecipe(recs.recipe)}
                            className="text-sm font-medium bg-orange-100 hover:bg-orange-200 dark:bg-orange-800 dark:hover:bg-orange-700 text-orange-900 dark:text-orange-100 px-4 py-2 rounded-lg transition-colors"
                        >
                            View Full Recipe
                        </button>
                    </div>
                </div>
            </div>

            {/* Recipe Modal */}
            {selectedRecipe && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl">
                        <div className="p-6 space-y-6">
                            <div className="flex items-start justify-between">
                                <div>
                                    <span className="text-orange-600 font-medium text-sm mb-1 block">Recommended for {currentPhase}</span>
                                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{selectedRecipe.name}</h2>
                                </div>
                                <button
                                    onClick={() => setSelectedRecipe(null)}
                                    className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"
                                >
                                    <X className="w-6 h-6 text-slate-500" />
                                </button>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <h3 className="font-semibold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
                                        <Utensils className="w-4 h-4" /> Ingredients
                                    </h3>
                                    <ul className="list-disc list-inside space-y-1 text-slate-600 dark:text-slate-300">
                                        {selectedRecipe.ingredients.map((ing: string, i: number) => (
                                            <li key={i}>{ing}</li>
                                        ))}
                                    </ul>
                                </div>

                                <div>
                                    <h3 className="font-semibold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
                                        <ChefHat className="w-4 h-4" /> Instructions
                                    </h3>
                                    <ol className="list-decimal list-inside space-y-2 text-slate-600 dark:text-slate-300">
                                        {selectedRecipe.steps.map((step: string, i: number) => (
                                            <li key={i} className="pl-1"><span className="ml-1">{step}</span></li>
                                        ))}
                                    </ol>
                                </div>

                                <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-xl">
                                    <h3 className="font-semibold text-green-900 dark:text-green-300 mb-2 flex items-center gap-2">
                                        <CheckCircle className="w-4 h-4" /> Why this works
                                    </h3>
                                    <ul className="space-y-1">
                                        {selectedRecipe.benefits.map((benefit: string, i: number) => (
                                            <li key={i} className="text-sm text-green-800 dark:text-green-400">• {benefit}</li>
                                        ))}
                                    </ul>
                                </div>
                            </div>

                            <button
                                onClick={() => setSelectedRecipe(null)}
                                className="w-full bg-primary-600 hover:bg-primary-700 text-white font-medium py-3 rounded-xl transition-colors"
                            >
                                Close Recipe
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
