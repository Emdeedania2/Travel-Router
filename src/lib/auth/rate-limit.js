import redis from '../db/redis.js';
import { SEARCH_LIMIT_DAILY } from '../constants.js';

export async function checkSearchLimit(userId) {
  const key = `search_limit:${userId}`;
  const today = new Date().toISOString().split('T')[0];
  const limitKey = `${key}:${today}`;

  const count = await redis.get(limitKey);
  const currentCount = count ? parseInt(count, 10) : 0;

  if (currentCount >= SEARCH_LIMIT_DAILY) {
    return { allowed: false, remaining: 0 };
  }

  // Increment and set expiry to end of day
  const newCount = await redis.incr(limitKey);
  if (newCount === 1) {
    // Set expiry for the rest of the day
    const now = new Date();
    const endOfDay = new Date(now);
    endOfDay.setHours(23, 59, 59, 999);
    const secondsUntilEnd = Math.floor((endOfDay - now) / 1000);
    await redis.expire(limitKey, secondsUntilEnd);
  }

  return { allowed: true, remaining: SEARCH_LIMIT_DAILY - newCount };
}