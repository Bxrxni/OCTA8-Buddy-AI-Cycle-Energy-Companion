import React, { useState } from 'react';
import { Droplets, AlertTriangle, CheckCircle, Coffee, Sun, Moon, Sparkles, Apple, Info } from 'lucide-react';
// import { useApp } from '../context/AppContext';
import { getCycleInfo } from '../utils/cycleLogic';
import { getNutritionByPhase, getHydrationMessage } from '../utils/nutritionLogic';
import type { Nutrient, Meal } from '../utils/nutritionLogic';

// ============================================
// Sub-Components
// ============================================

// Nutrient Card Component
const NutrientCard: React.FC<{ nutrient: Nutrient }> = ({ nutrient }) => (
    <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-100 dark:border-slate-700 hover:shadow-md transition-all group">
        <div className="flex items-start gap-3">
            <div className="text-3xl">{nutrient.icon}</div>
            <div className="flex-1">
                <h4 className="font-bold text-slate-900 dark:text-white mb-1">{nutrient.name}</h4>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">{nutrient.benefit}</p>
                <div className="flex flex-wrap gap-1">
                    {nutrient.sources.map((source, i) => (
                        <span key={i} className="text-xs bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 px-2 py-1 rounded-full">
                            {source}
                        </span>
                    ))}
                </div>
            </div>
        </div>
    </div>
);

// Meal Card Component
const MealCard: React.FC<{ meal: Meal; type: string; icon: React.ReactNode; color: string }> = ({ meal, type, icon, color }) => (
    <div className={`${color} p-5 rounded-2xl border relative overflow-hidden group hover:shadow-lg transition-all`}>
        <div className="absolute top-2 right-2 opacity-10 group-hover:opacity-20 transition-opacity">
            {icon}
        </div>
        <div className="relative z-10">
            <div className="text-xs font-bold uppercase tracking-wider mb-2 opacity-80">{type}</div>
            <h4 className="font-bold text-slate-900 dark:text-white mb-2">{meal.name}</h4>
            <p className="text-sm text-slate-600 dark:text-slate-300 mb-3">{meal.description}</p>
            {meal.ingredients && (
                <div className="flex flex-wrap gap-1">
                    {meal.ingredients.slice(0, 4).map((ing, i) => (
                        <span key={i} className="text-xs bg-white/50 dark:bg-slate-900/30 px-2 py-0.5 rounded-full">
                            {ing}
                        </span>
                    ))}
                </div>
            )}
        </div>
    </div>
);

// Hydration Tracker Component
const HydrationTracker: React.FC<{ target: number; current: number; onUpdate: (val: number) => void }> = ({ target, current, onUpdate }) => (
    <div className="bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 p-6 rounded-2xl border border-blue-100 dark:border-blue-800/30">
        <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
                <Droplets className="w-5 h-5 text-blue-500" />
                <h3 className="font-bold text-slate-900 dark:text-white">Daily Hydration</h3>
            </div>
            <span className="text-sm font-medium text-blue-600 dark:text-blue-400">
                {current} / {target} glasses
            </span>
        </div>

        <div className="flex gap-2 mb-4 flex-wrap">
            {[...Array(target)].map((_, i) => (
                <button
                    key={i}
                    onClick={() => onUpdate(i < current ? i : i + 1)}
                    className={`w-8 h-10 rounded-lg transition-all transform hover:scale-105 ${i < current
                        ? 'bg-blue-500 shadow-lg shadow-blue-500/30'
                        : 'bg-blue-200 dark:bg-blue-800/50 hover:bg-blue-300'
                        }`}
                    aria-label={`Glass ${i + 1}`}
                />
            ))}
        </div>

        <p className="text-sm text-blue-700 dark:text-blue-300">
            {getHydrationMessage(current, target)}
        </p>
    </div>
);

// Foods to Avoid Component
const FoodsToAvoid: React.FC<{ foods: string[] }> = ({ foods }) => (
    <div className="bg-red-50 dark:bg-red-900/20 p-5 rounded-2xl border border-red-100 dark:border-red-800/30">
        <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="w-5 h-5 text-red-500" />
            <h3 className="font-bold text-red-900 dark:text-red-300">Foods to Limit</h3>
        </div>
        <ul className="space-y-2">
            {foods.map((food, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-red-800 dark:text-red-300">
                    <span className="text-red-400 mt-0.5">✕</span>
                    {food}
                </li>
            ))}
        </ul>
    </div>
);

// ============================================
// Main Component
// ============================================

export const NutritionGuide: React.FC = () => {
    // const { state } = useApp(); // Unused

    // Get current cycle day from state or default to 1
    const [cycleDay, setCycleDay] = useState<number>(1);
    const [hydration, setHydration] = useState<number>(0);

    // Get phase info from cycle logic
    const cycleInfo = getCycleInfo(cycleDay);

    // Get nutrition data for current phase
    const nutrition = getNutritionByPhase(cycleInfo.phase);

    return (
        <div className="space-y-8 animate-fade-in pb-8">
            {/* Header */}
            <header>
                <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Nutrition Guide</h1>
                <p className="text-slate-600 dark:text-slate-400">Eat in sync with your cycle for optimal energy and wellness.</p>
            </header>

            {/* Phase Hero Banner */}
            <div className={`bg-gradient-to-r ${nutrition.color} rounded-3xl p-8 text-white shadow-xl relative overflow-hidden`}>
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />

                <div className="relative z-10">
                    {/* Cycle Day Selector */}
                    <div className="flex flex-wrap items-center gap-4 mb-6">
                        <div className="bg-white/20 backdrop-blur-md rounded-xl px-4 py-2 flex items-center gap-3">
                            <label htmlFor="nutritionCycleDay" className="text-sm font-medium">Cycle Day:</label>
                            <input
                                id="nutritionCycleDay"
                                type="number"
                                min="1"
                                max="28"
                                value={cycleDay}
                                onChange={(e) => {
                                    const val = parseInt(e.target.value);
                                    if (!isNaN(val) && val >= 1 && val <= 28) setCycleDay(val);
                                }}
                                className="w-16 px-3 py-1 rounded-lg bg-white text-slate-900 font-bold text-center focus:outline-none"
                            />
                            <span className="text-sm opacity-80">/ 28</span>
                        </div>
                        <span className="bg-white/20 px-4 py-2 rounded-full font-medium backdrop-blur-sm flex items-center gap-2">
                            <span className="text-2xl">{nutrition.icon}</span>
                            {nutrition.phase}
                        </span>
                    </div>

                    {/* Title & Description */}
                    <h2 className="text-3xl md:text-4xl font-bold mb-3">{nutrition.title}</h2>
                    <p className="text-white/90 text-lg max-w-2xl mb-4">{nutrition.description}</p>

                    {/* Focus Goal Badge */}
                    <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-xl">
                        <Info className="w-4 h-4" />
                        <span className="text-sm font-medium">Focus: {nutrition.focusGoal}</span>
                    </div>
                </div>
            </div>

            {/* Key Nutrients Section */}
            <section>
                <div className="flex items-center gap-2 mb-4">
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white">Key Nutrients for This Phase</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {nutrition.nutrients.map((nutrient, i) => (
                        <NutrientCard key={i} nutrient={nutrient} />
                    ))}
                </div>
            </section>

            {/* Meal Plan Section */}
            <section>
                <div className="flex items-center gap-2 mb-4">
                    <Apple className="w-5 h-5 text-orange-500" />
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white">Daily Meal Inspiration</h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <MealCard
                        meal={nutrition.mealPlan.breakfast}
                        type="Breakfast"
                        icon={<Coffee className="w-16 h-16" />}
                        color="bg-orange-50 dark:bg-slate-800 border-orange-100 dark:border-slate-700"
                    />
                    <MealCard
                        meal={nutrition.mealPlan.lunch}
                        type="Lunch"
                        icon={<Sun className="w-16 h-16" />}
                        color="bg-green-50 dark:bg-slate-800 border-green-100 dark:border-slate-700"
                    />
                    <MealCard
                        meal={nutrition.mealPlan.dinner}
                        type="Dinner"
                        icon={<Moon className="w-16 h-16" />}
                        color="bg-blue-50 dark:bg-slate-800 border-blue-100 dark:border-slate-700"
                    />
                    <MealCard
                        meal={nutrition.mealPlan.snack}
                        type="Snack"
                        icon={<Sparkles className="w-16 h-16" />}
                        color="bg-pink-50 dark:bg-slate-800 border-pink-100 dark:border-slate-700"
                    />
                </div>
            </section>

            {/* Bottom Row: Hydration + Foods to Avoid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <HydrationTracker
                    target={nutrition.hydrationTarget}
                    current={hydration}
                    onUpdate={setHydration}
                />
                <FoodsToAvoid foods={nutrition.foodsToAvoid} />
            </div>
        </div>
    );
};
