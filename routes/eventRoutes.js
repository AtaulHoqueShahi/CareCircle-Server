
import express from "express";

import { verifyAuth } from "../middleware/authMiddleware.js";

import {
  createEvent,
  getUpcomingEvents,
  getEventById,
  updateEvent,
  deleteEvent,
} from "../controllers/eventController.js";

const router = express.Router();

// Public Routes
router.get("/", getUpcomingEvents);
router.get("/:id", getEventById);

// Protected Routes
router.post("/", verifyAuth, createEvent);
router.patch("/:id", verifyAuth, updateEvent);
router.delete("/:id", verifyAuth, deleteEvent);

export default router;
