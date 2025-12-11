#!/usr/bin/env node

/**
 * Environment Variables Checker
 * Run this script to verify all required environment variables are set
 */

const fs = require("fs");
const path = require("path");

const requiredEnvVars = [
  "OPENAI_API_KEY",
  "PINECONE_API_KEY",
  "PINECONE_INDEX",
];

const envPath = path.join(process.cwd(), ".env.local");

console.log("🔍 Checking environment variables...\n");

if (!fs.existsSync(envPath)) {
  console.error("❌ .env.local file not found!");
  console.log("\n📝 Please create .env.local file with the following variables:");
  console.log("   Copy from .env.local.example and fill in your values\n");
  process.exit(1);
}

require("dotenv").config({ path: envPath });

let allSet = true;

requiredEnvVars.forEach((varName) => {
  const value = process.env[varName];
  if (!value || value.includes("your_") || value.includes("xxxxx")) {
    console.error(`❌ ${varName} is not set or has placeholder value`);
    allSet = false;
  } else {
    console.log(`✅ ${varName} is set`);
  }
});

if (allSet) {
  console.log("\n✅ All required environment variables are set!");
  console.log("🚀 You're ready to run the application!\n");
} else {
  console.log("\n❌ Please set all required environment variables in .env.local\n");
  process.exit(1);
}

