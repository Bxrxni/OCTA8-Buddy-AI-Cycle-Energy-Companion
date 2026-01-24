// Nutrition Logic Utility for Phase-Based Nutrition Guidance
// src/utils/nutritionLogic.ts

// ============================================
// TypeScript Interfaces
// ============================================

export interface Nutrient {
    name: string;
    benefit: string;
    sources: string[];
    icon: string; // emoji
}

export interface Meal {
    name: string;
    description: string;
    ingredients?: string[];
}

export interface MealPlan {
    breakfast: Meal;
    lunch: Meal;
    dinner: Meal;
    snack: Meal;
}

export interface PhaseNutrition {
    phase: string;
    title: string;
    focusGoal: string;
    description: string;
    color: string;
    icon: string;
    hydrationTarget: number; // glasses per day
    nutrients: Nutrient[];
    foodsToAvoid: string[];
    mealPlan: MealPlan;
}

// ============================================
// Phase-Specific Nutrition Data
// ============================================

const MENSTRUAL_NUTRITION: PhaseNutrition = {
    phase: 'Menstrual Phase',
    title: 'Restore & Replenish',
    focusGoal: 'Replenish iron, reduce inflammation, ease cramps',
    description: 'Your body is shedding the uterine lining. Focus on warming, iron-rich foods to restore energy and reduce discomfort.',
    color: 'from-red-500 to-rose-600',
    icon: '🌙',
    hydrationTarget: 10,
    nutrients: [
        {
            name: 'Iron',
            benefit: 'Replaces blood loss, prevents fatigue and anemia',
            sources: ['Spinach', 'Red meat', 'Lentils', 'Tofu', 'Chickpeas'],
            icon: '🩸'
        },
        {
            name: 'Magnesium',
            benefit: 'Reduces muscle cramps and tension',
            sources: ['Dark chocolate', 'Pumpkin seeds', 'Almonds', 'Bananas'],
            icon: '💎'
        },
        {
            name: 'Vitamin C',
            benefit: 'Enhances iron absorption',
            sources: ['Oranges', 'Bell peppers', 'Strawberries', 'Broccoli'],
            icon: '🍊'
        },
        {
            name: 'Omega-3',
            benefit: 'Reduces inflammation and menstrual pain',
            sources: ['Salmon', 'Walnuts', 'Chia seeds', 'Flaxseeds'],
            icon: '🐟'
        },
        {
            name: 'Zinc',
            benefit: 'Supports immune function during hormonal shifts',
            sources: ['Oysters', 'Beef', 'Pumpkin seeds', 'Cashews'],
            icon: '🥩'
        }
    ],
    foodsToAvoid: ['Caffeine (increases cramps)', 'Salty foods (causes bloating)', 'Alcohol (worsens fatigue)', 'Cold/raw foods (TCM: slows circulation)', 'Processed sugar (inflammation)'],
    mealPlan: {
        breakfast: {
            name: 'Warm Oatmeal with Berries',
            description: 'Iron-fortified oats topped with strawberries and a drizzle of honey',
            ingredients: ['Oats', 'Mixed berries', 'Honey', 'Cinnamon']
        },
        lunch: {
            name: 'Spinach & Lentil Soup',
            description: 'Iron-packed comfort food with warming spices',
            ingredients: ['Spinach', 'Red lentils', 'Turmeric', 'Ginger', 'Garlic']
        },
        dinner: {
            name: 'Grilled Salmon with Quinoa',
            description: 'Omega-3 rich protein with complete amino acids',
            ingredients: ['Salmon fillet', 'Quinoa', 'Roasted vegetables', 'Lemon']
        },
        snack: {
            name: 'Dark Chocolate & Ginger Tea',
            description: 'Magnesium boost with anti-inflammatory warmth',
            ingredients: ['70% dark chocolate', 'Fresh ginger', 'Honey']
        }
    }
};

const FOLLICULAR_NUTRITION: PhaseNutrition = {
    phase: 'Follicular Phase',
    title: 'Energize & Grow',
    focusGoal: 'Support rising estrogen, boost energy, nourish egg development',
    description: 'Estrogen is climbing, bringing renewed energy. Light, fresh foods help metabolize hormones and fuel your rising vitality.',
    color: 'from-emerald-500 to-teal-600',
    icon: '🌱',
    hydrationTarget: 8,
    nutrients: [
        {
            name: 'Probiotics',
            benefit: 'Supports gut health and estrogen metabolism',
            sources: ['Yogurt', 'Kimchi', 'Sauerkraut', 'Kefir', 'Miso'],
            icon: '🦠'
        },
        {
            name: 'Vitamin E',
            benefit: 'Supports follicle development and skin health',
            sources: ['Avocado', 'Almonds', 'Sunflower seeds', 'Olive oil'],
            icon: '🥑'
        },
        {
            name: 'B Vitamins',
            benefit: 'Converts food to energy, supports metabolism',
            sources: ['Eggs', 'Whole grains', 'Leafy greens', 'Legumes'],
            icon: '🥚'
        },
        {
            name: 'Phytoestrogens',
            benefit: 'Gently supports healthy estrogen levels',
            sources: ['Flaxseeds', 'Soy', 'Sesame seeds', 'Berries'],
            icon: '🫘'
        },
        {
            name: 'Zinc',
            benefit: 'Crucial for healthy ovulation',
            sources: ['Pumpkin seeds', 'Chickpeas', 'Cashews', 'Hemp seeds'],
            icon: '🎃'
        }
    ],
    foodsToAvoid: ['Heavy fried foods (slows digestion)', 'Excess sugar (hormone disruption)', 'Too much dairy (some women sensitive)', 'Alcohol (hormone interference)'],
    mealPlan: {
        breakfast: {
            name: 'Avocado Toast with Poached Egg',
            description: 'Healthy fats and protein for sustained morning energy',
            ingredients: ['Whole grain bread', 'Avocado', 'Egg', 'Microgreens', 'Lemon']
        },
        lunch: {
            name: 'Buddha Bowl with Kimchi',
            description: 'Fermented foods to support estrogen metabolism',
            ingredients: ['Brown rice', 'Kimchi', 'Edamame', 'Carrots', 'Tahini dressing']
        },
        dinner: {
            name: 'Herb-Crusted Chicken with Vegetables',
            description: 'Lean protein with colorful antioxidant-rich sides',
            ingredients: ['Chicken breast', 'Fresh herbs', 'Asparagus', 'Sweet potato']
        },
        snack: {
            name: 'Fresh Fruit Salad with Flaxseeds',
            description: 'Vitamin-rich with phytoestrogens',
            ingredients: ['Berries', 'Mango', 'Kiwi', 'Ground flaxseeds', 'Mint']
        }
    }
};

const OVULATION_NUTRITION: PhaseNutrition = {
    phase: 'Ovulation Phase',
    title: 'Peak Performance',
    focusGoal: 'Support liver detox, maintain peak energy, protect egg quality',
    description: 'Estrogen peaks and you release an egg. Fiber-rich foods help your liver clear excess estrogen while antioxidants protect egg quality.',
    color: 'from-violet-500 to-purple-600',
    icon: '✨',
    hydrationTarget: 10,
    nutrients: [
        {
            name: 'Fiber',
            benefit: 'Helps liver eliminate excess estrogen',
            sources: ['Broccoli', 'Cauliflower', 'Brussels sprouts', 'Kale'],
            icon: '🥦'
        },
        {
            name: 'Antioxidants',
            benefit: 'Protects egg quality from oxidative stress',
            sources: ['Blueberries', 'Pomegranate', 'Green tea', 'Dark leafy greens'],
            icon: '🫐'
        },
        {
            name: 'Glutathione',
            benefit: 'Master antioxidant for cellular health',
            sources: ['Asparagus', 'Avocado', 'Spinach', 'Garlic', 'Onions'],
            icon: '🧅'
        },
        {
            name: 'Vitamin D',
            benefit: 'Supports hormone balance and mood',
            sources: ['Sunlight', 'Fatty fish', 'Egg yolks', 'Fortified foods'],
            icon: '☀️'
        },
        {
            name: 'Folate',
            benefit: 'Essential for cell division and DNA synthesis',
            sources: ['Leafy greens', 'Lentils', 'Asparagus', 'Beets'],
            icon: '🥬'
        }
    ],
    foodsToAvoid: ['Processed foods (liver burden)', 'Alcohol (disrupts hormone clearance)', 'Excess caffeine (depletes nutrients)', 'Refined carbs (blood sugar spikes)'],
    mealPlan: {
        breakfast: {
            name: 'Green Smoothie Bowl',
            description: 'Fiber and antioxidant powerhouse',
            ingredients: ['Spinach', 'Banana', 'Blueberries', 'Chia seeds', 'Almond butter']
        },
        lunch: {
            name: 'Quinoa Salad with Cruciferous Veggies',
            description: 'Estrogen-clearing cruciferous vegetables with complete protein',
            ingredients: ['Quinoa', 'Broccoli', 'Kale', 'Chickpeas', 'Lemon tahini']
        },
        dinner: {
            name: 'Baked Cod with Asparagus',
            description: 'Light protein with glutathione-rich vegetable',
            ingredients: ['Cod fillet', 'Asparagus', 'Garlic', 'Olive oil', 'Lemon']
        },
        snack: {
            name: 'Handful of Raw Almonds',
            description: 'Vitamin E and healthy fats for sustained energy',
            ingredients: ['Raw almonds', 'Optional: dark chocolate chips']
        }
    }
};

const LUTEAL_NUTRITION: PhaseNutrition = {
    phase: 'Luteal Phase',
    title: 'Calm & Comfort',
    focusGoal: 'Stabilize mood, reduce PMS, support progesterone',
    description: 'Progesterone rises then falls. Complex carbs boost serotonin while magnesium helps with PMS symptoms like bloating and mood swings.',
    color: 'from-amber-500 to-orange-600',
    icon: '🍂',
    hydrationTarget: 9,
    nutrients: [
        {
            name: 'Magnesium',
            benefit: 'Reduces PMS symptoms, anxiety, and bloating',
            sources: ['Pumpkin seeds', 'Dark chocolate', 'Spinach', 'Black beans'],
            icon: '🎃'
        },
        {
            name: 'Vitamin B6',
            benefit: 'Supports progesterone production and mood',
            sources: ['Turkey', 'Chicken', 'Potatoes', 'Bananas', 'Chickpeas'],
            icon: '🍌'
        },
        {
            name: 'Complex Carbs',
            benefit: 'Boosts serotonin (mood) and stabilizes blood sugar',
            sources: ['Sweet potato', 'Brown rice', 'Oats', 'Quinoa'],
            icon: '🍠'
        },
        {
            name: 'Calcium',
            benefit: 'Reduces mood swings and cramps',
            sources: ['Yogurt', 'Cheese', 'Sardines', 'Fortified plant milk'],
            icon: '🥛'
        },
        {
            name: 'Tryptophan',
            benefit: 'Precursor to serotonin for better mood',
            sources: ['Turkey', 'Eggs', 'Cheese', 'Nuts', 'Seeds'],
            icon: '🦃'
        }
    ],
    foodsToAvoid: ['Caffeine (worsens anxiety/sleep)', 'Sugar (mood swings)', 'Salty foods (bloating)', 'Alcohol (disrupts sleep)', 'Spicy foods (can worsen symptoms)'],
    mealPlan: {
        breakfast: {
            name: 'Sweet Potato & Egg Hash',
            description: 'Complex carbs with protein for stable energy',
            ingredients: ['Sweet potato', 'Eggs', 'Bell peppers', 'Onions', 'Herbs']
        },
        lunch: {
            name: 'Turkey & Hummus Wrap',
            description: 'B6-rich protein with satisfying fiber',
            ingredients: ['Whole wheat wrap', 'Turkey slices', 'Hummus', 'Spinach', 'Cucumber']
        },
        dinner: {
            name: 'Brown Rice Vegetable Curry',
            description: 'Warm, comforting complex carbs with anti-inflammatory spices',
            ingredients: ['Brown rice', 'Chickpeas', 'Coconut milk', 'Turmeric', 'Ginger']
        },
        snack: {
            name: 'Banana with Almond Butter',
            description: 'Perfect PMS-fighting combo of magnesium and B6',
            ingredients: ['Banana', 'Almond butter', 'Optional: cinnamon']
        }
    }
};

// ============================================
// Main Function
// ============================================

/**
 * Get comprehensive nutrition data for a given menstrual phase
 * @param phase - The menstrual phase name
 * @returns PhaseNutrition object with all nutrition data
 */
export const getNutritionByPhase = (phase: string): PhaseNutrition => {
    const phaseMap: Record<string, PhaseNutrition> = {
        'Menstrual Phase': MENSTRUAL_NUTRITION,
        'Follicular Phase': FOLLICULAR_NUTRITION,
        'Ovulation Phase': OVULATION_NUTRITION,
        'Ovulatory Phase': OVULATION_NUTRITION, // Alias
        'Luteal Phase': LUTEAL_NUTRITION
    };

    // Return matching phase or fallback to Menstrual
    return phaseMap[phase] || MENSTRUAL_NUTRITION;
};

/**
 * Get all phases for comparison or selection
 */
export const getAllPhases = (): PhaseNutrition[] => {
    return [MENSTRUAL_NUTRITION, FOLLICULAR_NUTRITION, OVULATION_NUTRITION, LUTEAL_NUTRITION];
};

/**
 * Get hydration message based on target
 */
export const getHydrationMessage = (current: number, target: number): string => {
    const percentage = (current / target) * 100;
    if (percentage >= 100) return "🎉 Great job! You've hit your hydration goal!";
    if (percentage >= 75) return "💪 Almost there! Keep sipping!";
    if (percentage >= 50) return "👍 Halfway there! Keep going!";
    if (percentage >= 25) return "💧 Good start! Remember to drink more water.";
    return "🚰 Time to hydrate! Your body needs water.";
};
