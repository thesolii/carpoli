import type { NextConfig } from "next";

const config: NextConfig = {
  // Allow isolated build verification while the development server is running.
  distDir: process.env.CARPOLI_BUILD_DIR || ".next",
};

export default config;
