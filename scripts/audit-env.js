/**
 * Audit script — check which env vars are loaded at build time
 * Run: node scripts/audit-env.js
 */

console.log("🔍 Environment Variables Audit\n");

const requiredVars = [
  "NEXT_PUBLIC_FIREBASE_API_KEY",
  "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN",
  "NEXT_PUBLIC_FIREBASE_DATABASE_URL",
  "NEXT_PUBLIC_FIREBASE_PROJECT_ID",
  "NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET",
  "NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID",
  "NEXT_PUBLIC_FIREBASE_APP_ID",
];

const optionalVars = ["FIREBASE_DATABASE_SECRET", "NEXT_PUBLIC_BASE_PATH"];

console.log("✅ REQUIRED (NEXT_PUBLIC_*):");
requiredVars.forEach((key) => {
  const value = process.env[key];
  if (value) {
    const masked = value.substring(0, 10) + "..." + value.substring(value.length - 5);
    console.log(`  ✓ ${key} = ${masked}`);
  } else {
    console.log(`  ✗ ${key} = MISSING ⚠️`);
  }
});

console.log("\n📦 OPTIONAL:");
optionalVars.forEach((key) => {
  const value = process.env[key];
  if (value) {
    console.log(`  ✓ ${key} = ${value}`);
  } else {
    console.log(`  - ${key} = (not set)`);
  }
});

const isConfigured = requiredVars.every((key) => process.env[key]);
console.log(`\n${isConfigured ? "🎉 Firebase CONFIGURED" : "⚠️  Firebase NOT CONFIGURED — will use mock data"}`);

process.exit(isConfigured ? 0 : 1);
