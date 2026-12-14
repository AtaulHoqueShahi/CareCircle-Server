
import "dotenv/config";
import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;

if (!uri) {
  throw new Error("MONGODB_URI is missing from .env file");
}

const client = new MongoClient(uri);
const db = client.db("CareCircleDB");

let isConnected = false;

export { client, db };

export async function connectToMongoDB() {
  try {
    if (isConnected) return db;

    await client.connect();
    await client.db("admin").command({ ping: 1 });

    isConnected = true;

    console.log("MongoDB Connected Successfully!");

    return db;
  } catch (error) {
    console.error("MongoDB Connection Error:", error);
    throw error;
  }
}

export function getDB() {
  if (!isConnected) {
    throw new Error("Database is not connected.");
  }

  return db;
}
