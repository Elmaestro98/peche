import mongoose from "mongoose";

const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://localhost:27017/peche";
if (!process.env.MONGODB_URI) {
  console.warn("MONGODB_URI not set, using default local MongoDB connection");
}

export async function connectMongoDB() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log("Connected to MongoDB successfully");
  } catch (error) {
    console.error("Failed to connect to MongoDB:", error);
    // Don't throw error in development, just log it
    if (process.env.NODE_ENV === "production") {
      throw error;
    }
  }
}

export { mongoose };
