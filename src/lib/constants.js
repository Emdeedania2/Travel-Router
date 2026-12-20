export const SEARCH_LIMIT_DAILY = 3;
export const CACHE_TTL_FLIGHT = 300; // 5 minutes
export const CACHE_TTL_TRAIN = 86400; // 24 hours
export const PRO_PRICE_YEARLY = 30000; // ₦
export const PRO_PRICE_MONTHLY = 3000; // ₦
export const CURRENCY = 'NGN';
export const MAX_RECENT_SEARCHES = 5;

export const CLASS_OPTIONS = {
  economy: 'Economy',
  business: 'Business',
};

export const TIME_PRESETS = [
  { label: 'Any Time', value: 'any' },
  { label: 'Morning (6am–12pm)', value: 'morning' },
  { label: 'Afternoon (12pm–6pm)', value: 'afternoon' },
  { label: 'Evening (6pm–12am)', value: 'evening' },
];

export const SORT_OPTIONS = [
  { label: 'Best Value', value: 'best' },
  { label: 'Price: Low → High', value: 'price_asc' },
  { label: 'Price: High → Low', value: 'price_desc' },
];

export const PROVIDER_TYPES = {
  FLIGHT: 'flight',
  TRAIN: 'train',
};