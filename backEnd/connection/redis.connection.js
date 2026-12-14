import "dotenv/config"
import Redis from "ioredis";

const redis = new Redis(process.env.REDIS_URL)

redis.on("connect", () => console.log("Redis Connected!"))
redis.on("error", (e) => console.log("Redis Error!", e.message))

export default redis