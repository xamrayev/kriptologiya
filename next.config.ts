import os from "node:os";
import type { NextConfig } from "next";

/**
 * Dev rejimda Next.js faqat localhost dan kelgan so'rovlarga JS/HMR beradi. Sinfda boshqa
 * kompyuterlar server kompyuterining tarmoq manzili (masalan, 10.42.0.105) orqali kiradi,
 * shuning uchun shu kompyuterning barcha IPv4 manzillari ruxsat etiladi.
 * Qo'shimcha manzillar: KRIPTOLAB_DEV_ORIGINS="192.168.1.5,lab.local"
 */
const localIps = Object.values(os.networkInterfaces())
  .flat()
  .filter((i) => i && i.family === "IPv4" && !i.internal)
  .map((i) => i!.address);
const extra = (process.env.KRIPTOLAB_DEV_ORIGINS ?? "").split(",").map((s) => s.trim()).filter(Boolean);

const nextConfig: NextConfig = {
  // Native (Rust) modullar serverda bundle qilinmaydi
  serverExternalPackages: ["@tursodatabase/database", "@node-rs/argon2"],
  allowedDevOrigins: [...localIps, ...extra],
};

export default nextConfig;
