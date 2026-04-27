import express from "express";
import {
  getAllProperties,
  getProperty,
  createProperty,
  updateProperty,
  deleteProperty,
} from "../controllers/property.controller.js";
import { protect } from "../middleware/auth.middleware.js";
import upload from "../middleware/upload.middleware.js";

const router = express.Router();

// Public routes
router.get("/", getAllProperties);
router.get("/:id", getProperty);

// Protected routes — with image upload support
router.post("/", protect, upload.array("images", 5), createProperty);
router.put("/:id", protect, upload.array("images", 5), updateProperty);
router.delete("/:id", protect, deleteProperty);

export default router;