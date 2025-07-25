#!/usr/bin/env node

const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

console.log("🚀 Setting up AppPech - Pirogue Registration System\n");

// Check if Node.js version is sufficient
const nodeVersion = process.version;
const majorVersion = parseInt(nodeVersion.slice(1).split(".")[0]);
if (majorVersion < 18) {
  console.error(
    "❌ Node.js version 18 or higher is required. Current version:",
    nodeVersion
  );
  process.exit(1);
}

console.log("✅ Node.js version check passed:", nodeVersion);

// Create backend .env file if it doesn't exist
const backendEnvPath = path.join(__dirname, "backend", ".env");
if (!fs.existsSync(backendEnvPath)) {
  console.log("📝 Creating backend .env file...");
  const envContent = `# Database Configuration
MONGODB_URI=mongodb://localhost:27017/apppech

# Session Configuration
SESSION_SECRET=your-session-secret-here-change-in-production

# Server Configuration
PORT=5000
NODE_ENV=development

# CORS Configuration
CORS_ORIGIN=http://localhost:5173

# Authentication Configuration
AUTH_USERNAME=admin
AUTH_PASSWORD=admin123
`;
  fs.writeFileSync(backendEnvPath, envContent);
  console.log("✅ Backend .env file created");
} else {
  console.log("✅ Backend .env file already exists");
}

// Install dependencies
console.log("\n📦 Installing dependencies...");
try {
  console.log("Installing root dependencies...");
  execSync("npm install", { stdio: "inherit" });

  console.log("Installing backend dependencies...");
  execSync("cd backend && npm install", { stdio: "inherit" });

  console.log("Installing frontend dependencies...");
  execSync("cd frontend && npm install", { stdio: "inherit" });

  console.log("✅ All dependencies installed successfully");
} catch (error) {
  console.error("❌ Error installing dependencies:", error.message);
  process.exit(1);
}

console.log("\n🎉 Setup completed successfully!");
console.log("\nNext steps:");
console.log("1. Make sure MongoDB is running on your system");
console.log("2. Update the MONGODB_URI in backend/.env if needed");
console.log('3. Run "npm run dev" to start both backend and frontend');
console.log("4. Open http://localhost:5173 in your browser");
console.log("5. Login with admin/admin123");
console.log("\nFor more information, see README.md");
