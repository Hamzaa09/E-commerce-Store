import redis from "../connection/redis.connection.js";

const createLimiter = ({ prefix, windowSec, limit }) => {
  return async (req, res, next) => {
    try {
      const key = `${prefix}${req.ip}`;

      const result = await redis
        .multi()
        .incr(key)
        .expire(key, windowSec, "NX")
        .ttl(key)
        .exec();

      const count = result[0][1];
      const ttl = result[2][1];

      res.set({
        "RateLimit-Limit": limit,
        "RateLimit-Remaining": Math.max(0, limit - count),
        "RateLimit-Reset": ttl,
      });

      if (count > limit) {
        res.set("Retry-After", ttl);

        return res.status(429).json({
          success: false,
          error: `Too many requests, please try again after ${Math.ceil(ttl / 60)} minutes`,
        });
      }

      next();
    } catch (err) {
      console.error("Rate limiter error: ", err.message);
      next();
    }
  };
};

export const loginLimiter = createLimiter({
  prefix: "rl:login:",
  windowSec: 900,
  limit: 10,
});

export const signupLimiter = createLimiter({
  prefix: "rl:signup:",
  windowSec: 3600,
  limit: 10,
});

export const refreshLimiter = createLimiter({
  prefix: "rl:refresh:",
  windowSec: 900,
  limit: 60,
});
