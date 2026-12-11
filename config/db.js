
import "dotenv/config";
import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;

if (!uri) {
  throw new Error("MONGODB_URI is missing from .env file");
}


export const client = new MongoClient(uri);

export const db = client.db("CareCircleDB");

let isConnected = false;

export async function connectToMongoDB() {
  try {
    if (isConnected) return db;

    await client.connect();

    await client.db("admin").command({ ping: 1 });

    isConnected = true;

    console.log("✅ MongoDB Connected Successfully!");

    return db;
  } catch (error) {
    console.error("❌ MongoDB Connection Failed:", error);
    throw error;
  }
}

export function getDB() {
  if (!isConnected) {
    throw new Error("MongoDB is not connected!");
  }

  return db;
}

export async function disconnectFromMongoDB() {
  await client.close();
  isConnected = false;
  console.log("MongoDB connection closed.");
}
