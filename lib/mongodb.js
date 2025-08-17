import mongoose from "mongoose";

let isConnected = false;

export async function connectDb() {
    if (isConnected) {
        console.log("Already connected to MongoDB");
        return;
    }

    try {
        console.log("Attempting to connect to:", process.env.MONGO);
        
        if (!process.env.MONGO) {
            throw new Error("MONGO environment variable is not set");
        }

        await mongoose.connect(process.env.MONGO, {
            dbName: "learn"
        });
        
        isConnected = true;
        console.log("✅ Successfully connected to MongoDB");
        
    } catch (err) {
        console.error("❌ MongoDB connection failed:");
        console.error("Error message:", err.message);
        console.error("Full error:", err);
        throw err; // Re-throw so the API route can handle it
    }
}