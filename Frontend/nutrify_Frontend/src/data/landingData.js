// Public food catalog summary, sample thali dishes, and protein champions
// derived from Nutrify's live food database (58 foods total across 7 categories).
import pkg from '../../package.json';

export const CATALOG_FOODS = [
  {
    "id": "6b1b57d1858ed27501d0e92e",
    "name": "Banana",
    "category": "Fruits",
    "isVeg": true,
    "calories": 89,
    "protein": 1.1,
    "carbs": 22.8,
    "fats": 0.3
  },
  {
    "id": "6b1b57d1858ed27501d0e92f",
    "name": "Apple",
    "category": "Fruits",
    "isVeg": true,
    "calories": 52,
    "protein": 0.3,
    "carbs": 13.8,
    "fats": 0.2
  },
  {
    "id": "6b1b57d1858ed27501d0e930",
    "name": "Orange",
    "category": "Fruits",
    "isVeg": true,
    "calories": 47,
    "protein": 0.9,
    "carbs": 11.8,
    "fats": 0.1
  },
  {
    "id": "6b1b57d1858ed27501d0e931",
    "name": "Papaya",
    "category": "Fruits",
    "isVeg": true,
    "calories": 43,
    "protein": 0.5,
    "carbs": 10.8,
    "fats": 0.3
  },
  {
    "id": "6b1b57d1858ed27501d0e932",
    "name": "Watermelon",
    "category": "Fruits",
    "isVeg": true,
    "calories": 30,
    "protein": 0.6,
    "carbs": 7.6,
    "fats": 0.2
  },
  {
    "id": "6b1b57d1858ed27501d0e933",
    "name": "Mango",
    "category": "Fruits",
    "isVeg": true,
    "calories": 60,
    "protein": 0.8,
    "carbs": 15,
    "fats": 0.4
  },
  {
    "id": "6b1b57d1858ed27501d0e934",
    "name": "Avocado",
    "category": "Fruits",
    "isVeg": true,
    "calories": 160,
    "protein": 2,
    "carbs": 8.5,
    "fats": 14.7
  },
  {
    "id": "6b1b57d1858ed27501d0e935",
    "name": "Carrot",
    "category": "Vegetables",
    "isVeg": true,
    "calories": 41,
    "protein": 0.9,
    "carbs": 9.6,
    "fats": 0.2
  },
  {
    "id": "6b1b57d1858ed27501d0e936",
    "name": "Broccoli",
    "category": "Vegetables",
    "isVeg": true,
    "calories": 34,
    "protein": 2.8,
    "carbs": 6.6,
    "fats": 0.4
  },
  {
    "id": "6b1b57d1858ed27501d0e937",
    "name": "Potato (Boiled)",
    "category": "Vegetables",
    "isVeg": true,
    "calories": 87,
    "protein": 1.9,
    "carbs": 20.1,
    "fats": 0.1
  },
  {
    "id": "6b1b57d1858ed27501d0e938",
    "name": "Spinach",
    "category": "Vegetables",
    "isVeg": true,
    "calories": 23,
    "protein": 2.9,
    "carbs": 3.6,
    "fats": 0.4
  },
  {
    "id": "6b1b57d1858ed27501d0e939",
    "name": "Cucumber",
    "category": "Vegetables",
    "isVeg": true,
    "calories": 15,
    "protein": 0.7,
    "carbs": 3.6,
    "fats": 0.1
  },
  {
    "id": "6b1b57d1858ed27501d0e93a",
    "name": "Tomato",
    "category": "Vegetables",
    "isVeg": true,
    "calories": 18,
    "protein": 0.9,
    "carbs": 3.9,
    "fats": 0.2
  },
  {
    "id": "6b1b57d1858ed27501d0e93b",
    "name": "White Rice (Cooked)",
    "category": "Grains",
    "isVeg": true,
    "calories": 130,
    "protein": 2.7,
    "carbs": 28.2,
    "fats": 0.3
  },
  {
    "id": "6b1b57d1858ed27501d0e93c",
    "name": "Oats (Dry)",
    "category": "Grains",
    "isVeg": true,
    "calories": 389,
    "protein": 16.9,
    "carbs": 66.3,
    "fats": 6.9
  },
  {
    "id": "6b1b57d1858ed27501d0e93d",
    "name": "Whole Wheat Chapati",
    "category": "Indian Dishes",
    "isVeg": true,
    "calories": 297,
    "protein": 9.8,
    "carbs": 46,
    "fats": 7.5
  },
  {
    "id": "6b1b57d1858ed27501d0e93e",
    "name": "Plain Dosa",
    "category": "Indian Dishes",
    "isVeg": true,
    "calories": 168,
    "protein": 4,
    "carbs": 29,
    "fats": 3.5
  },
  {
    "id": "6b1b57d1858ed27501d0e93f",
    "name": "Idli",
    "category": "Indian Dishes",
    "isVeg": true,
    "calories": 146,
    "protein": 4.5,
    "carbs": 30,
    "fats": 0.7
  },
  {
    "id": "6b1b57d1858ed27501d0e940",
    "name": "Poha",
    "category": "Indian Dishes",
    "isVeg": true,
    "calories": 180,
    "protein": 3.5,
    "carbs": 30,
    "fats": 5
  },
  {
    "id": "6b1b57d1858ed27501d0e941",
    "name": "Upma",
    "category": "Indian Dishes",
    "isVeg": true,
    "calories": 150,
    "protein": 4,
    "carbs": 23,
    "fats": 4.5
  },
  {
    "id": "6b1b57d1858ed27501d0e942",
    "name": "Vegetable Biryani",
    "category": "Indian Dishes",
    "isVeg": true,
    "calories": 150,
    "protein": 3.5,
    "carbs": 24,
    "fats": 4.5
  },
  {
    "id": "6b1b57d1858ed27501d0e943",
    "name": "Chicken Biryani",
    "category": "Indian Dishes",
    "isVeg": false,
    "calories": 180,
    "protein": 9,
    "carbs": 20,
    "fats": 7
  },
  {
    "id": "6b1b57d1858ed27501d0e944",
    "name": "Dal Tadka",
    "category": "Indian Dishes",
    "isVeg": true,
    "calories": 120,
    "protein": 6,
    "carbs": 15,
    "fats": 4
  },
  {
    "id": "6b1b57d1858ed27501d0e945",
    "name": "Rajma Curry",
    "category": "Indian Dishes",
    "isVeg": true,
    "calories": 125,
    "protein": 6.5,
    "carbs": 18,
    "fats": 3
  },
  {
    "id": "6b1b57d1858ed27501d0e946",
    "name": "Chole Masala",
    "category": "Indian Dishes",
    "isVeg": true,
    "calories": 165,
    "protein": 7,
    "carbs": 22,
    "fats": 5
  },
  {
    "id": "6b1b57d1858ed27501d0e947",
    "name": "Palak Paneer",
    "category": "Indian Dishes",
    "isVeg": true,
    "calories": 170,
    "protein": 8,
    "carbs": 6,
    "fats": 12
  },
  {
    "id": "6b1b57d1858ed27501d0e948",
    "name": "Paneer Butter Masala",
    "category": "Indian Dishes",
    "isVeg": true,
    "calories": 230,
    "protein": 8,
    "carbs": 9,
    "fats": 18
  },
  {
    "id": "6b1b57d1858ed27501d0e949",
    "name": "Samosa",
    "category": "Indian Dishes",
    "isVeg": true,
    "calories": 262,
    "protein": 4,
    "carbs": 32,
    "fats": 13
  },
  {
    "id": "6b1b57d1858ed27501d0e94a",
    "name": "Pakora",
    "category": "Indian Dishes",
    "isVeg": true,
    "calories": 280,
    "protein": 6,
    "carbs": 28,
    "fats": 16
  },
  {
    "id": "6b1b57d1858ed27501d0e94b",
    "name": "Pav Bhaji",
    "category": "Indian Dishes",
    "isVeg": true,
    "calories": 180,
    "protein": 4,
    "carbs": 25,
    "fats": 7
  },
  {
    "id": "6b1b57d1858ed27501d0e94c",
    "name": "Aloo Paratha",
    "category": "Indian Dishes",
    "isVeg": true,
    "calories": 260,
    "protein": 5,
    "carbs": 35,
    "fats": 11
  },
  {
    "id": "6b1b57d1858ed27501d0e94d",
    "name": "Vegetable Pulao",
    "category": "Indian Dishes",
    "isVeg": true,
    "calories": 145,
    "protein": 3,
    "carbs": 23,
    "fats": 4
  },
  {
    "id": "6b1b57d1858ed27501d0e94e",
    "name": "Curd Rice",
    "category": "Indian Dishes",
    "isVeg": true,
    "calories": 120,
    "protein": 3,
    "carbs": 18,
    "fats": 3.5
  },
  {
    "id": "6b1b57d1858ed27501d0e94f",
    "name": "Vegetable Khichdi",
    "category": "Indian Dishes",
    "isVeg": true,
    "calories": 110,
    "protein": 4,
    "carbs": 18,
    "fats": 2.5
  },
  {
    "id": "6b1b57d1858ed27501d0e950",
    "name": "Chicken Curry",
    "category": "Indian Dishes",
    "isVeg": false,
    "calories": 170,
    "protein": 15,
    "carbs": 5,
    "fats": 10
  },
  {
    "id": "6b1b57d1858ed27501d0e951",
    "name": "Tandoori Chicken",
    "category": "Indian Dishes",
    "isVeg": false,
    "calories": 190,
    "protein": 25,
    "carbs": 3,
    "fats": 8
  },
  {
    "id": "6b1b57d1858ed27501d0e952",
    "name": "Fish Curry",
    "category": "Indian Dishes",
    "isVeg": false,
    "calories": 140,
    "protein": 14,
    "carbs": 5,
    "fats": 7
  },
  {
    "id": "6b1b57d1858ed27501d0e953",
    "name": "Boiled Egg",
    "category": "Protein",
    "isVeg": false,
    "calories": 155,
    "protein": 12.6,
    "carbs": 1.1,
    "fats": 10.6
  },
  {
    "id": "6b1b57d1858ed27501d0e954",
    "name": "Chicken Breast (Cooked)",
    "category": "Protein",
    "isVeg": false,
    "calories": 165,
    "protein": 31,
    "carbs": 0,
    "fats": 3.6
  },
  {
    "id": "6b1b57d1858ed27501d0e955",
    "name": "Paneer",
    "category": "Dairy",
    "isVeg": true,
    "calories": 265,
    "protein": 18.3,
    "carbs": 1.2,
    "fats": 20.8
  },
  {
    "id": "6b1b57d1858ed27501d0e956",
    "name": "Milk (Whole)",
    "category": "Dairy",
    "isVeg": true,
    "calories": 61,
    "protein": 3.2,
    "carbs": 4.8,
    "fats": 3.3
  },
  {
    "id": "6b1b57d1858ed27501d0e957",
    "name": "Plain Curd",
    "category": "Dairy",
    "isVeg": true,
    "calories": 61,
    "protein": 3.5,
    "carbs": 4.7,
    "fats": 3.3
  },
  {
    "id": "6b1b57d1858ed27501d0e958",
    "name": "Tofu",
    "category": "Protein",
    "isVeg": true,
    "calories": 76,
    "protein": 8,
    "carbs": 1.9,
    "fats": 4.8
  },
  {
    "id": "6b1b57d1858ed27501d0e959",
    "name": "Almonds",
    "category": "Nuts",
    "isVeg": true,
    "calories": 579,
    "protein": 21.2,
    "carbs": 21.6,
    "fats": 49.9
  },
  {
    "id": "6b1b57d1858ed27501d0e95a",
    "name": "Peanuts",
    "category": "Nuts",
    "isVeg": true,
    "calories": 567,
    "protein": 25.8,
    "carbs": 16.1,
    "fats": 49.2
  },
  {
    "id": "6b1b57d1858ed27501d0e95b",
    "name": "Boiled Chickpeas",
    "category": "Protein",
    "isVeg": true,
    "calories": 164,
    "protein": 8.9,
    "carbs": 27.4,
    "fats": 2.6
  },
  {
    "id": "6b1b57d1858ed27501d0e95c",
    "name": "Boiled Kidney Beans",
    "category": "Protein",
    "isVeg": true,
    "calories": 127,
    "protein": 8.7,
    "carbs": 22.8,
    "fats": 0.5
  },
  {
    "id": "6b1b57d1858ed27501d0e95d",
    "name": "Sweet Potato (Boiled)",
    "category": "Vegetables",
    "isVeg": true,
    "calories": 76,
    "protein": 1.4,
    "carbs": 17.7,
    "fats": 0.1
  },
  {
    "id": "6b1b57d1858ed27501d0e95e",
    "name": "Mixed Vegetable Curry",
    "category": "Indian Dishes",
    "isVeg": true,
    "calories": 120,
    "protein": 3,
    "carbs": 12,
    "fats": 6
  },
  {
    "id": "6b1b57d1858ed27501d0e95f",
    "name": "Masala Dosa",
    "category": "Indian Dishes",
    "isVeg": true,
    "calories": 190,
    "protein": 4,
    "carbs": 30,
    "fats": 6
  },
  {
    "id": "6b1b57d1858ed27501d0e960",
    "name": "Medu Vada",
    "category": "Indian Dishes",
    "isVeg": true,
    "calories": 280,
    "protein": 8,
    "carbs": 30,
    "fats": 14
  },
  {
    "id": "6b1b57d1858ed27501d0e961",
    "name": "Besan Chilla",
    "category": "Indian Dishes",
    "isVeg": true,
    "calories": 180,
    "protein": 7,
    "carbs": 22,
    "fats": 7
  },
  {
    "id": "6b1b57d1858ed27501d0e962",
    "name": "Thepla",
    "category": "Indian Dishes",
    "isVeg": true,
    "calories": 250,
    "protein": 6,
    "carbs": 35,
    "fats": 9
  },
  {
    "id": "6b1b57d1858ed27501d0e963",
    "name": "Dhokla",
    "category": "Indian Dishes",
    "isVeg": true,
    "calories": 160,
    "protein": 6,
    "carbs": 25,
    "fats": 4
  },
  {
    "id": "6b1b57d1858ed27501d0e964",
    "name": "Pesarattu",
    "category": "Indian Dishes",
    "isVeg": true,
    "calories": 145,
    "protein": 7,
    "carbs": 22,
    "fats": 3
  },
  {
    "id": "6b1b57d1858ed27501d0e965",
    "name": "Rava Kesari",
    "category": "Indian Dishes",
    "isVeg": true,
    "calories": 300,
    "protein": 4,
    "carbs": 48,
    "fats": 10
  },
  {
    "id": "6b1b57d1858ed27501d0e966",
    "name": "Gulab Jamun",
    "category": "Indian Dishes",
    "isVeg": true,
    "calories": 320,
    "protein": 5,
    "carbs": 45,
    "fats": 14
  },
  {
    "id": "6b1b57d1858ed27501d0e967",
    "name": "Jalebi",
    "category": "Indian Dishes",
    "isVeg": true,
    "calories": 350,
    "protein": 2,
    "carbs": 75,
    "fats": 8
  }
];

export const CATALOG_TOTALS = {
  total: 58,
  indianDishes: 32,
  vegetarian: 52,
  nonVeg: 6,
  macrosTracked: 3,
};

export const CATALOG_CATEGORIES = [
  {
    id: 'indian-dishes',
    name: 'Indian Dishes',
    count: 32,
    examples: ['Whole Wheat Chapati', 'Plain Dosa', 'Idli'],
  },
  {
    id: 'fruits',
    name: 'Fruits',
    count: 7,
    examples: ['Banana', 'Apple', 'Orange'],
  },
  {
    id: 'vegetables',
    name: 'Vegetables',
    count: 7,
    examples: ['Carrot', 'Broccoli', 'Potato (Boiled)'],
  },
  {
    id: 'protein',
    name: 'Protein',
    count: 5,
    examples: ['Boiled Egg', 'Chicken Breast (Cooked)', 'Tofu'],
  },
  {
    id: 'dairy',
    name: 'Dairy',
    count: 3,
    examples: ['Paneer', 'Milk (Whole)', 'Plain Curd'],
  },
  {
    id: 'grains',
    name: 'Grains',
    count: 2,
    examples: ['White Rice (Cooked)', 'Oats (Dry)'],
  },
  {
    id: 'nuts',
    name: 'Nuts',
    count: 2,
    examples: ['Almonds', 'Peanuts'],
  },
];

CATALOG_CATEGORIES.forEach((cat) => {
  const list = CATALOG_FOODS.filter((f) => f.category === cat.name);
  const top = [...list].sort((a, b) => b.protein - a.protein)[0];
  cat.topProtein = top ? { name: top.name, grams: top.protein } : null;
});

export const HERO_CARD_STATS = [
  { value: CATALOG_TOTALS.total, label: 'Foods in catalog' },
  { value: CATALOG_TOTALS.indianDishes, label: 'Indian dishes' },
  { value: CATALOG_TOTALS.macrosTracked, label: 'Macros tracked' },
];

const CATEGORY_BAR_COLORS = {
  'indian-dishes': '#3038E8',
  fruits: '#FF4A2E',
  vegetables: '#0F9D62',
  protein: '#FFB703',
  dairy: '#FFE1EA',
  grains: '#FFFFFF',
  nuts: '#A5B4FC',
};

export const STATS_STRIP = [
  {
    value: CATALOG_TOTALS.total,
    label: 'Foods',
    descriptor: `in ${CATALOG_CATEGORIES.length} categories`,
    pct: 100,
    barColor: null,
    segments: CATALOG_CATEGORIES.map((cat) => ({
      id: cat.id,
      name: cat.name,
      count: cat.count,
      pct: Number(((cat.count / CATALOG_TOTALS.total) * 100).toFixed(2)),
      color: CATEGORY_BAR_COLORS[cat.id] || '#FFFFFF',
    })),
  },
  {
    value: CATALOG_TOTALS.indianDishes,
    label: 'Indian dishes',
    descriptor: `${Math.round((CATALOG_TOTALS.indianDishes / CATALOG_TOTALS.total) * 100)}% of the catalog`,
    pct: Math.round((CATALOG_TOTALS.indianDishes / CATALOG_TOTALS.total) * 100),
    barColor: 'mango',
    segments: null,
  },
  {
    value: CATALOG_TOTALS.vegetarian,
    label: 'Vegetarian',
    descriptor: `${Math.round((CATALOG_TOTALS.vegetarian / CATALOG_TOTALS.total) * 100)}% of the catalog`,
    pct: Math.round((CATALOG_TOTALS.vegetarian / CATALOG_TOTALS.total) * 100),
    barColor: 'coriander',
    segments: null,
  },
  {
    value: CATALOG_TOTALS.nonVeg,
    label: 'Non-veg',
    descriptor: `${Math.round((CATALOG_TOTALS.nonVeg / CATALOG_TOTALS.total) * 100)}% of the catalog`,
    pct: Math.round((CATALOG_TOTALS.nonVeg / CATALOG_TOTALS.total) * 100),
    barColor: 'chilli',
    segments: null,
  },
];

const CATEGORY_PILL_META = {
  'indian-dishes': { variant: 'ultramarine', icon: 'utensils' },
  fruits: { variant: 'chilli', icon: 'apple' },
  vegetables: { variant: 'coriander', icon: 'carrot' },
  protein: { variant: 'mango', icon: 'beef' },
  dairy: { variant: 'lassi', icon: 'milk' },
  grains: { variant: 'white', icon: 'wheat' },
  nuts: { variant: 'mango', icon: 'nut' },
};

export const HERO_CATEGORY_PILLS = CATALOG_CATEGORIES.map((cat) => ({
  id: cat.id,
  label: cat.name,
  count: cat.count,
  variant: CATEGORY_PILL_META[cat.id]?.variant || 'white',
  icon: CATEGORY_PILL_META[cat.id]?.icon || 'utensils',
}));

export const TICKER_FOODS = [
  { name: 'Dal Tadka', isVeg: true },
  { name: 'Whole Wheat Chapati', isVeg: true },
  { name: 'Paneer Butter Masala', isVeg: true },
  { name: 'White Rice (Cooked)', isVeg: true },
  { name: 'Plain Dosa', isVeg: true },
  { name: 'Idli', isVeg: true },
  { name: 'Plain Curd', isVeg: true },
  { name: 'Palak Paneer', isVeg: true },
  { name: 'Gulab Jamun', isVeg: true },
  { name: 'Tandoori Chicken', isVeg: false },
  { name: 'Boiled Egg', isVeg: false },
  { name: 'Almonds', isVeg: true },
  { name: 'Peanuts', isVeg: true },
  { name: 'Banana', isVeg: true },
  { name: 'Broccoli', isVeg: true },
  { name: 'Oats (Dry)', isVeg: true },
];

// Dishes rendered on the 3D Thali; macro values come from the project's catalog (per 100g serving).
// Dishes not present in the catalog omit macro values so only their name is shown.
export const SAMPLE_PLATE_DISHES = [
  { id: 'rice', name: 'White Rice (Cooked)', mainMacro: 'carbs', protein: 2.7, carbs: 28.2, fats: 0.3, calories: 130 },
  { id: 'roti', name: 'Whole Wheat Chapati', mainMacro: 'carbs', protein: 9.8, carbs: 46, fats: 7.5, calories: 297 },
  { id: 'dal', name: 'Dal Tadka', mainMacro: 'protein', protein: 6, carbs: 15, fats: 4, calories: 120 },
  { id: 'paneer', name: 'Paneer Butter Masala', mainMacro: 'fats', protein: 8, carbs: 9, fats: 18, calories: 230 },
  { id: 'curd', name: 'Plain Curd', mainMacro: 'carbs', protein: 3.5, carbs: 4.7, fats: 3.3, calories: 61 },
  { id: 'gulab-jamun', name: 'Gulab Jamun', mainMacro: 'carbs', protein: 5, carbs: 45, fats: 14, calories: 320 },
  { id: 'papad', name: 'Roasted Papad', mainMacro: null },
  { id: 'pickle', name: 'Mango Pickle', mainMacro: null },
  { id: 'lemon', name: 'Lemon Wedge', mainMacro: null },
  { id: 'onion', name: 'Onion Rings', mainMacro: null },
];

export const SAMPLE_THALI_MACROS = SAMPLE_PLATE_DISHES.reduce(
  (acc, dish) => {
    if (typeof dish.protein === 'number') acc.protein = Number((acc.protein + dish.protein).toFixed(1));
    if (typeof dish.carbs === 'number') acc.carbs = Number((acc.carbs + dish.carbs).toFixed(1));
    if (typeof dish.fats === 'number') acc.fats = Number((acc.fats + dish.fats).toFixed(1));
    if (typeof dish.calories === 'number') acc.calories += dish.calories;
    return acc;
  },
  { protein: 0, carbs: 0, fats: 0, calories: 0 }
);

export const MAIN_SOURCE_LABELS = {
  protein: 'Main source: Dal, Paneer',
  carbs: 'Main source: Rice, Roti',
  fats: 'Main source: Papad, Gulab Jamun',
};

export const PROTEIN_CHAMPIONS = [
  {
    rank: 1,
    name: 'Chicken Breast (Cooked)',
    category: 'Protein',
    proteinPer100g: 31,
  },
  {
    rank: 2,
    name: 'Peanuts',
    category: 'Nuts',
    proteinPer100g: 25.8,
  },
  {
    rank: 3,
    name: 'Tandoori Chicken',
    category: 'Indian Dishes',
    proteinPer100g: 25,
  },
];

export function getTopProteinFoods(vegOnly = false) {
  return [...CATALOG_FOODS]
    .filter((food) => (!vegOnly ? true : food.isVeg))
    .sort((a, b) => b.protein - a.protein)
    .slice(0, 5)
    .map((food, idx) => ({
      ...food,
      rank: idx + 1,
    }));
}

const topProteinFood = [...CATALOG_FOODS].sort((a, b) => b.protein - a.protein)[0];
const topCarbsFood = [...CATALOG_FOODS].sort((a, b) => b.carbs - a.carbs)[0];
const topFatsFood = [...CATALOG_FOODS].sort((a, b) => b.fats - a.fats)[0];
const lowestCalFood = [...CATALOG_FOODS].sort((a, b) => a.calories - b.calories)[0];

export const MACRO_LEADERS = [
  {
    id: 'highest-protein',
    label: 'Highest protein',
    food: topProteinFood.name,
    value: `${topProteinFood.protein} g`,
    unit: 'per 100 g',
    variant: 'coriander',
  },
  {
    id: 'highest-carbs',
    label: 'Highest carbs',
    food: topCarbsFood.name,
    value: `${topCarbsFood.carbs} g`,
    unit: 'per 100 g',
    variant: 'mango',
  },
  {
    id: 'highest-fats',
    label: 'Highest fats',
    food: topFatsFood.name,
    value: `${topFatsFood.fats} g`,
    unit: 'per 100 g',
    variant: 'chilli',
  },
  {
    id: 'lowest-calories',
    label: 'Lowest calories',
    food: lowestCalFood.name,
    value: `${lowestCalFood.calories} kcal`,
    unit: 'per 100 g',
    variant: 'lassi',
  },
];

export const REGISTER_FORM_PREVIEW_FIELDS = [
  { step: 1, label: 'Name' },
  { step: 1, label: 'Email' },
  { step: 1, label: 'Password' },
  { step: 2, label: 'Age' },
  { step: 2, label: 'Height (cm)' },
  { step: 2, label: 'Weight (kg)' },
];

export const HOW_IT_WORKS_SEARCH_PREVIEW = CATALOG_FOODS.filter((f) =>
  ['Dal Tadka', 'Paneer Butter Masala', 'Whole Wheat Chapati'].includes(f.name)
);

export const HOW_IT_WORKS_STEPPER_FOOD =
  CATALOG_FOODS.find((f) => f.name === 'Plain Dosa') || CATALOG_FOODS[0];

export const INSIDE_APP_FEATURES = [
  {
    id: 'dashboard',
    title: 'Live thali dashboard',
    description: 'Watch your protein, carbs, and fats fill the 3D steel thali from today’s logged meals.',
    route: '/dashboard',
    variant: 'ultramarine',
  },
  {
    id: 'foods',
    title: 'Food catalog with Quick Add',
    description: 'Search 58 foods, filter veg or non-veg, and log servings directly from each card.',
    route: '/foods',
    variant: 'mango',
  },
  {
    id: 'track',
    title: 'Meal tracking by date',
    description: 'Browse your logged meals day by day on a swipeable date strip.',
    route: '/track',
    variant: 'white',
  },
  {
    id: 'admin',
    title: 'Overview charts',
    description: 'Inspect catalog macro splits and top logged foods in the admin overview.',
    route: '/admin',
    variant: 'lassi',
  },
  {
    id: 'profile',
    title: 'Your stats profile',
    description: 'Review your meals logged, days tracked, and body measurements in one place.',
    route: '/profile',
    variant: 'coriander',
  },
];

export const BUILT_WITH = [
  ...Object.keys(pkg.dependencies || {}),
  ...(pkg.devDependencies?.vite ? ['vite'] : []),
];

// Public profile URLs for footer social icons.
export const SOCIAL_LINKS = {
  github: 'https://github.com/kriethikesh007',
  linkedin: 'https://www.linkedin.com/in/kriethikesh-r-m-a65224373/',
};

if (import.meta.env.DEV) {
  const categorySum = CATALOG_CATEGORIES.reduce((sum, cat) => sum + cat.count, 0);
  if (categorySum !== CATALOG_TOTALS.total) {
    console.warn(
      `[landingData] Category counts sum to ${categorySum}, expected ${CATALOG_TOTALS.total}.`
    );
  }
}
