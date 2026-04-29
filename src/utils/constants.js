export const PROVINCES = [
  'Western Province', 'Central Province', 'Southern Province',
  'Northern Province', 'Eastern Province', 'North Western Province',
  'North Central Province', 'Uva Province', 'Sabaragamuwa Province'
];

export const DISTRICTS = {
  'Western Province':       ['Colombo', 'Gampaha', 'Kalutara'],
  'Central Province':       ['Kandy', 'Matale', 'Nuwara Eliya'],
  'Southern Province':      ['Galle', 'Matara', 'Hambantota'],
  'Northern Province':      ['Jaffna', 'Kilinochchi', 'Mannar', 'Mullaitivu', 'Vavuniya'],
  'Eastern Province':       ['Ampara', 'Batticaloa', 'Trincomalee'],
  'North Western Province': ['Kurunegala', 'Puttalam'],
  'North Central Province': ['Anuradhapura', 'Polonnaruwa'],
  'Uva Province':           ['Badulla', 'Monaragala'],
  'Sabaragamuwa Province':  ['Kegalle', 'Ratnapura']
};

export const CUISINE_TYPES = [
  'Sri Lankan', 'Indian', 'Chinese', 'Western', 'Italian', 'Thai',
  'Japanese', 'Seafood', 'Vegetarian', 'Vegan', 'Fast Food',
  'Street Food', 'Desserts', 'Beverages', 'BBQ', 'Fusion', 'Other'
];

export const RESTAURANT_TYPES = [
  { value: 'restaurant', label: 'Restaurant' },
  { value: 'juice_bar',  label: 'Juice Bar' },
  { value: 'food_truck', label: 'Food Truck' },
  { value: 'cafe',       label: 'Café' },
  { value: 'bakery',     label: 'Bakery' },
  { value: 'other',      label: 'Other' }
];

export const PRICE_RANGES = [
  { value: 'budget',   label: 'Budget (Under LKR 500)',       icon: '₨' },
  { value: 'moderate', label: 'Moderate (LKR 500–1500)',      icon: '₨₨' },
  { value: 'expensive',label: 'Expensive (LKR 1500–3000)',    icon: '₨₨₨' },
  { value: 'luxury',   label: 'Luxury (Above LKR 3000)',      icon: '₨₨₨₨' }
];

export const BLOG_CATEGORIES = [
  { value: 'dish_spotlight',    label: 'Dish Spotlight' },
  { value: 'restaurant_review', label: 'Restaurant Review' },
  { value: 'food_culture',      label: 'Food Culture' },
  { value: 'recipes',           label: 'Recipes' },
  { value: 'news',              label: 'News' },
  { value: 'events',            label: 'Events' },
  { value: 'tips',              label: 'Tips & Tricks' }
];

export const DAYS_OF_WEEK = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];

export const STATUS_COLORS = {
  pending:   'badge-saffron',
  approved:  'badge-green',
  rejected:  'badge-red',
  suspended: 'badge-gray'
};

export const TYPE_ICONS = {
  restaurant: '🍽️',
  juice_bar:  '🥤',
  food_truck: '🚚',
  cafe:       '☕',
  bakery:     '🥐',
  other:      '🍴'
};

export const SL_CENTER = [7.8731, 80.7718];
export const SL_BOUNDS = [[5.9, 79.6], [9.9, 81.9]];

export const PROVINCE_COORDS = {
  'Western Province':       [6.9271, 79.8612],
  'Central Province':       [7.2906, 80.6337],
  'Southern Province':      [6.0535, 80.2210],
  'Northern Province':      [9.6615, 80.0255],
  'Eastern Province':       [7.8731, 81.6719],
  'North Western Province': [7.7102, 80.3427],
  'North Central Province': [8.3114, 80.4037],
  'Uva Province':           [6.8428, 81.3398],
  'Sabaragamuwa Province':  [6.7056, 80.3847]
};