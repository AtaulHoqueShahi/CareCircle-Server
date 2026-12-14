
import { getDB } from "../config/db.js";
import { ObjectId } from "mongodb";

const COLLECTION_NAME = "events";

export function getEventCollection() {
  return getDB().collection(COLLECTION_NAME);
}

export function isValidObjectId(id) {
  return ObjectId.isValid(id);
}

export function createEventDocument(data, user) {
  return {
    title: data.title.trim(),
    description: data.description.trim(),
    category: data.category,
    image: data.image.trim(),
    location: data.location.trim(),
    date: new Date(data.date),
    creatorEmail: user.email,
    creatorName: user.name || "",
    creatorId: user.id,
    joinedUsers: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}
