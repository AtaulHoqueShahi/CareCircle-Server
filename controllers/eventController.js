
import {
  getEventCollection,
  createEventDocument,
  isValidObjectId,
} from "../models/eventModel.js";

import { ObjectId } from "mongodb";

// Create Event
export async function createEvent(req, res) {
  try {
    const { title, description, category, image, location, date } = req.body;

    if (
      !title?.trim() ||
      !description?.trim() ||
      !category ||
      !image?.trim() ||
      !location?.trim() ||
      !date
    ) {
      return res.status(400).json({
        success: false,
        message: "All event fields are required.",
      });
    }

    const eventDate = new Date(date);

    if (Number.isNaN(eventDate.getTime()) || eventDate <= new Date()) {
      return res.status(400).json({
        success: false,
        message: "Event date must be in the future.",
      });
    }

    const event = createEventDocument(req.body, req.user);
    const result = await getEventCollection().insertOne(event);

    return res.status(201).json({
      success: true,
      message: "Event created successfully.",
      event: {
        ...event,
        _id: result.insertedId,
      },
    });
  } catch (error) {
    console.error("Create Event Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create event.",
    });
  }
}

// Get Upcoming Events
export async function getUpcomingEvents(req, res) {
  try {
    const events = await getEventCollection()
      .find({ date: { $gt: new Date() } })
      .sort({ date: 1 })
      .toArray();

    return res.status(200).json({
      success: true,
      count: events.length,
      events,
    });
  } catch (error) {
    console.error("Get Events Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch events.",
    });
  }
}

// Get Logged-in User's Own Events
export async function getMyEvents(req, res) {
  try {
    const events = await getEventCollection()
      .find({
        creatorId: req.user.id,
      })
      .sort({ date: 1 })
      .toArray();

    return res.status(200).json({
      success: true,
      count: events.length,
      events,
    });
  } catch (error) {
    console.error("Get My Events Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch your events.",
    });
  }
}

// Get Event By ID
export async function getEventById(req, res) {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID.",
      });
    }

    const event = await getEventCollection().findOne({
      _id: new ObjectId(id),
    });

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found.",
      });
    }

    return res.status(200).json({
      success: true,
      event,
    });
  } catch (error) {
    console.error("Get Event Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch event.",
    });
  }
}

// Update Own Event
export async function updateEvent(req, res) {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID.",
      });
    }

    const collection = getEventCollection();
    const event = await collection.findOne({
      _id: new ObjectId(id),
    });

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found.",
      });
    }

    if (event.creatorId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You can only update your own events.",
      });
    }

    const { title, description, category, image, location, date } = req.body;

    if (
      !title?.trim() ||
      !description?.trim() ||
      !category ||
      !image?.trim() ||
      !location?.trim() ||
      !date
    ) {
      return res.status(400).json({
        success: false,
        message: "All event fields are required.",
      });
    }

    const eventDate = new Date(date);

    if (Number.isNaN(eventDate.getTime()) || eventDate <= new Date()) {
      return res.status(400).json({
        success: false,
        message: "Event date must be in the future.",
      });
    }

    await collection.updateOne(
      { _id: new ObjectId(id) },
      {
        $set: {
          title: title.trim(),
          description: description.trim(),
          category,
          image: image.trim(),
          location: location.trim(),
          date: eventDate,
          updatedAt: new Date(),
        },
      }
    );

    return res.status(200).json({
      success: true,
      message: "Event updated successfully.",
    });
  } catch (error) {
    console.error("Update Event Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update event.",
    });
  }
}

// Delete Own Event
export async function deleteEvent(req, res) {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID.",
      });
    }

    const collection = getEventCollection();
    const event = await collection.findOne({
      _id: new ObjectId(id),
    });

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found.",
      });
    }

    if (event.creatorId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You can only delete your own events.",
      });
    }

    await collection.deleteOne({
      _id: new ObjectId(id),
    });

    return res.status(200).json({
      success: true,
      message: "Event deleted successfully.",
    });
  } catch (error) {
    console.error("Delete Event Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete event.",
    });
  }
}

// Join Event
export async function joinEvent(req, res) {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID.",
      });
    }

    const collection = getEventCollection();
    const userId = req.user.id;

    const result = await collection.updateOne(
      {
        _id: new ObjectId(id),
        date: { $gt: new Date() },
        "joinedUsers.userId": { $ne: userId },
      },
      {
        $push: {
          joinedUsers: {
            userId,
            name: req.user.name || "",
            email: req.user.email,
            joinedAt: new Date(),
          },
        },
      }
    );

    if (result.modifiedCount === 1) {
      return res.status(200).json({
        success: true,
        message: "You joined the event successfully.",
      });
    }

    const event = await collection.findOne({
      _id: new ObjectId(id),
    });

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found.",
      });
    }

    if (new Date(event.date) <= new Date()) {
      return res.status(400).json({
        success: false,
        message: "This event is no longer available for joining.",
      });
    }

    return res.status(409).json({
      success: false,
      message: "You have already joined this event.",
    });
  } catch (error) {
    console.error("Join Event Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to join event.",
    });
  }
}

// Leave Event
export async function leaveEvent(req, res) {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID.",
      });
    }

    const result = await getEventCollection().updateOne(
      {
        _id: new ObjectId(id),
        "joinedUsers.userId": req.user.id,
      },
      {
        $pull: {
          joinedUsers: {
            userId: req.user.id,
          },
        },
      }
    );

    if (result.modifiedCount === 0) {
      return res.status(404).json({
        success: false,
        message: "You have not joined this event.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "You left the event successfully.",
    });
  } catch (error) {
    console.error("Leave Event Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to leave event.",
    });
  }
}

// Get Logged-in User's Joined Events
export async function getJoinedEvents(req, res) {
  try {
    const events = await getEventCollection()
      .find({
        "joinedUsers.userId": req.user.id,
      })
      .sort({ date: 1 })
      .toArray();

    return res.status(200).json({
      success: true,
      count: events.length,
      events,
    });
  } catch (error) {
    console.error("Get Joined Events Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch joined events.",
    });
  }
}
