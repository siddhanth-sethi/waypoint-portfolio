import { execSync } from "node:child_process";
import type { NextConfig } from "next";

// Build footer facts (brief §10.11): real commit and build date, never invented.
function commit() {
  if (process.env.VERCEL_GIT_COMMIT_SHA) return process.env.VERCEL_GIT_COMMIT_SHA.slice(0, 7);
  try {
    return execSync("git rev-parse --short HEAD", { stdio: ["ignore", "pipe", "ignore"] })
      .toString()
      .trim();
  } catch {
    return "";
  }
}

const nextConfig: NextConfig = {
  env: {
    BUILD_COMMIT: commit(),
    BUILD_DATE: new Date().toISOString().slice(0, 10),
  },
};

export default nextConfig;
