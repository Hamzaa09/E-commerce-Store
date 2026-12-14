import redis from "../connection/redis.connection.js";

const tokenKey = (hash) => `rt:${hash}`;
const familyKey = (family) => `rt:family:${family}`;
const userKey = (userId) => `rt:user:${userId}`;
const TTL = 7 * 24 * 60 * 60;

export const store = {
  async save({ userId, family, tokenHash }) {
    await redis
      .multi()
      .hset(tokenKey(tokenHash), {
        userId: String(userId),
        family,
        revoked: "0",
      })
      .expire(tokenKey(tokenHash), TTL)
      .sadd(familyKey(family), tokenHash)
      .expire(familyKey(family), TTL)
      .sadd(userKey(userId), tokenHash)
      .expire(userKey(userId), TTL)
      .exec();
  },

  async find(tokenHash) {
    const t = await redis.hgetall(tokenKey(tokenHash))
    if (!t.userId) return null
    return {...t, revoked: t.revoked === "1"}
  },
  

  async revoke(tokenHash) {
    if (await redis.exists(tokenKey(tokenHash))){
        await redis.hset(tokenKey(tokenHash), "revoked", "1")
    }
  },

  async revokeFamily(family) {
    const hashes = await redis.smembers(familyKey(family))
    await Promise.all(hashes.map((h) => store.revoke(h)))
  },

  async revokeUser(userId) {
    const hashes = await redis.smembers(userKey(userId));
    await Promise.all(hashes.map((h) => store.revoke(h)));
  },
};