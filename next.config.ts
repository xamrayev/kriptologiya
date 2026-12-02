import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Native (Rust) modullar serverda bundle qilinmaydi
  serverExternalPackages: ["@tursodatabase/database", "@node-rs/argon2"],
};

export default nextConfig;
