
import "dotenv/config";
import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;

if (!uri) {
  throw new Error("MONGODB_URI environment variable is missing.");
}

const client = new MongoClient(uri);
const db = client.db("CareCircleDB");

let isConnected = false;
let connectionPromise = null;

export { client, db };

export async function connectToMongoDB() {
  if (isConnected) {
    return db;
  }

  if (!connectionPromise) {
    connectionPromise = (async () => {
      await client.connect();
      await client.db("admin").command({ ping: 1 });

      isConnected = true;

      console.log("MongoDB Connected Successfully!");

      return db;
    })().catch((error) => {
      isConnected = false;
      connectionPromise = null;

      console.error("MongoDB Connection Error:", error);

      throw error;
    });
  }

  return connectionPromise;
}

export function getDB() {
  if (!isConnected) {
    throw new Error("Database is not connected.");
  }

  return db;
}
