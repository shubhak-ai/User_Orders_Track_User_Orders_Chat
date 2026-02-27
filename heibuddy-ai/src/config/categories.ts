export const CATEGORIES: Record<
  string,
  { name: string; subcategories: Record<string, string> }
> = {
  'mobility-travel': {
    name: 'Mobility & Travel',
    subcategories: {
      'cab-booking': 'Cab Booking',
      'auto-rickshaw': 'Auto Rickshaw',
      'bike-taxi': 'Bike Taxi',
      'flight-booking': 'Flight Booking',
      'train-booking': 'Train Booking',
      'bus-booking': 'Bus Booking',
      'metro-tickets': 'Metro Tickets',
    },
  },
  'food-groceries-daily-needs': {
    name: 'Food, Groceries & Daily Needs',
    subcategories: {
      'food-delivery': 'Food Delivery',
      'grocery-delivery': 'Grocery Delivery',
      'quick-commerce': 'Quick Commerce',
      'milk-dairy': 'Milk & Dairy',
      'meat-seafood': 'Meat & Seafood',
    },
  },
  'health-medical-wellness': {
    name: 'Health, Medical & Wellness',
    subcategories: {
      'doctor-consultation': 'Doctor Consultation',
      'medicine-delivery': 'Medicine Delivery',
      ambulance: 'Ambulance',
      'lab-tests': 'Lab Tests',
      'mental-health': 'Mental Health',
    },
  },
  'home-services': {
    name: 'Home Services',
    subcategories: {
      cleaning: 'Cleaning',
      plumbing: 'Plumbing',
      electrician: 'Electrician',
      'appliance-repair': 'Appliance Repair',
      'pest-control': 'Pest Control',
    },
  },
  'finance-payments': {
    name: 'Finance & Payments',
    subcategories: {
      'bill-payments': 'Bill Payments',
      'mobile-recharge': 'Mobile Recharge',
      'money-transfer': 'Money Transfer',
      insurance: 'Insurance',
    },
  },
};

export const TTS_SUPPORTED_LANGUAGES = [
  'en', 'hi', 'es', 'fr', 'de', 'it', 'pt', 'pl', 'zh', 'ja', 'ko',
  'nl', 'tr', 'sv', 'id', 'fil', 'ms', 'ro', 'uk', 'el', 'cs', 'da',
  'fi', 'bg', 'hr', 'sk', 'ar', 'hu', 'no', 'vi', 'ru',
];

export const WAKE_WORD_VARIANTS = [
  // English variants
  'hey buddy', 'hei buddy', 'he buddy', 'hay buddy', 'hi buddy',
  // Phonetic transliterations from Hindi/Indic languages
  'hey badi', 'he badi', 'hay badi', 'hi badi',
  'hey bari', 'he bari', 'hay bari', 'hi bari',
  'hey baddi', 'he baddi', 'hay baddi',
  'hey bady', 'he bady', 'hay bady',
  // Common mishearings
  'hey body', 'he body', 'hay body',
  'hey birdie', 'hey birdy',
  'hey buddi', 'he buddi',
  'a buddy', 'a badi', 'a bari',
  // Without space (continuous speech)
  'heybuddy', 'hebuddy', 'haybuddy', 'hibadi', 'hebadi',
];
