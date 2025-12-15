import { createClient } from "redis";
import dotenv from "dotenv";

dotenv.config();

const url = process.env.REDIS_URL;
const redis = createClient({ url });
redis.on("error", () => {});
// if (url) {
//   redis.connect().catch(() => {})
// }

export { redis };
