const { createClient } = require('redis');
let redisClient = null;
const memory = new Map();
async function connectCache() {
  if (!process.env.REDIS_URL) { console.log('REDIS_URL not set: using a small in-memory cache fallback.'); return; }
  try {
    redisClient = createClient({ url: process.env.REDIS_URL });
    redisClient.on('error', err => console.warn('Redis cache unavailable:', err.message));
    await redisClient.connect(); console.log('Redis cache connected.');
  } catch (err) { redisClient = null; console.warn('Redis connection failed; using in-memory fallback:', err.message); }
}
async function get(key) {
  if (redisClient?.isReady) {
    try { const value = await redisClient.get(key); if (value) return JSON.parse(value); }
    catch (err) { console.warn('Redis read failed; trying local cache:', err.message); }
  }
  const item = memory.get(key);
  if (!item || item.expiresAt < Date.now()) { memory.delete(key); return null; }
  return item.value;
}
async function set(key, value, ttlSeconds = 30) {
  memory.set(key, { value, expiresAt: Date.now() + ttlSeconds * 1000 });
  if (redisClient?.isReady) { try { await redisClient.set(key, JSON.stringify(value), { EX: ttlSeconds }); } catch (err) { console.warn('Redis write failed; local fallback remains active:', err.message); } }
}
async function delByPrefix(prefix) {
  if (redisClient?.isReady) {
    try { let cursor = '0'; do { const reply = await redisClient.scan(cursor, { MATCH: `${prefix}*`, COUNT: 100 }); cursor = reply.cursor; if (reply.keys.length) await redisClient.del(reply.keys); } while (cursor !== '0'); }
    catch (err) { console.warn('Redis invalidation failed; cache keys will expire naturally:', err.message); }
  }
  for (const key of memory.keys()) if (key.startsWith(prefix)) memory.delete(key);
}
async function closeCache() { if (redisClient?.isReady) { try { await redisClient.quit(); } catch {} } }
module.exports = { connectCache, get, set, delByPrefix, closeCache };
