import { Redis } from '@upstash/redis';

let redis;
if (process.env.UPSTASH_REDIS_REST_URL) {
  redis = Redis.fromEnv();
} else {
  // Mock redis client to prevent crashes when Upstash keys are missing
  redis = {
    get: async () => null,
    set: async () => 'OK',
    setex: async () => 'OK',
    del: async () => 1,
    incr: async () => 1,
    expire: async () => 1,
  };
}

export default redis;