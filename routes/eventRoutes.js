
import express from "express";

import { verifyAuth } from "../middleware/authMiddleware.js";

import {
  createEvent,
  getUpcomingEvents,
  getMyEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  joinEvent,
  leaveEvent,
  getJoinedEvents,
} from "../controllers/eventController.js";

const router = express.Router();


router.get("/", getUpcomingEvents);


// Keep /mine and /joined/me before /:id
router.get("/mine", verifyAuth, getMyEvents);
router.get("/joined/me", verifyAuth, getJoinedEvents);

router.get("/:id", getEventById);


router.post("/", verifyAuth, createEvent);
router.post("/:id/join", verifyAuth, joinEvent);
router.delete("/:id/leave", verifyAuth, leaveEvent);
router.patch("/:id", verifyAuth, updateEvent);
router.delete("/:id", verifyAuth, deleteEvent);

export default router;
