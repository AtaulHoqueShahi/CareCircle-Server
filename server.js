
import "dotenv/config";

import express from "express";
import cors from "cors";
import { toNodeHandler } from "better-auth/node";

import { auth } from "./config/auth.js";
import { connectToMongoDB, getDB } from "./config/db.js";
import eventRoutes from "./routes/eventRoutes.js";

const app = express();
const PORT = process.env.PORT || 5000;

// CORS
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true,
  })
);

// Connect MongoDB before handling requests
app.use(async (req, res, next) => {
  try {
    await connectToMongoDB();
    next();
  } catch (error) {
    console.error("MongoDB Connection Error:", error);

    res.status(503).json({
      success: false,
      message: "Database connection failed.",
    });
  }
});

// Better Auth must be before body parsers
app.all("/api/auth/*splat", toNodeHandler(auth));

// Body Parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Home Route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to CareCircle API!",
  });
});

// Health Check
app.get("/api/health", async (req, res) => {
  try {
    await getDB().command({ ping: 1 });

    res.status(200).json({
      success: true,
      server: "running",
      database: "connected",
      authentication: "configured",
      message: "CareCircle API is working!",
    });
  } catch (error) {
    console.error("Health Check Error:", error);

    res.status(503).json({
      success: false,
      server: "running",
      database: "disconnected",
    });
  }
});

// Event API Routes
app.use("/api/events", eventRoutes);

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found",
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error("Server Error:", err);

  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal Server Error",
  });
});

// Export Express App for Vercel
export default app;

// Start Server Locally
if (!process.env.VERCEL) {
  const startServer = async () => {
    try {
      await connectToMongoDB();

      app.listen(PORT, () => {
        console.log(`CareCircle Server running on port ${PORT}`);
        console.log("Better Auth is configured!");
        console.log("Event API is ready!");
      });
    } catch (error) {
      console.error("Failed to start CareCircle Server:", error);
      process.exit(1);
    }
  };

  startServer();
}
