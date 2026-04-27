import express from "express";
import {
  createBooking,
  getMyBookings,
  getPropertyBookings,
  updateBookingStatus,
  cancelBooking,
} from "../controllers/booking.controller.js";
import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();

// All booking routes require authentication
router.use(protect);

// Student routes
router.post("/", createBooking);
router.get("/my", getMyBookings);
router.patch("/:id/cancel", cancelBooking);

// Owner routes
router.get("/property-bookings", getPropertyBookings);
router.patch("/:id/status", updateBookingStatus);

export default router;