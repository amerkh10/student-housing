import Booking from "../models/Booking.js";
import Property from "../models/Property.js";

// ── CREATE BOOKING ────────────────────────────────────────────
export const createBooking = async (req, res, next) => {
  try {
    const { propertyId, visitDate, message } = req.body;

    // Check property exists
    const property = await Property.findById(propertyId);
    if (!property) {
      return res.status(404).json({ message: "Property not found" });
    }

    // Owner cannot book their own property
    if (property.owner.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: "You cannot book your own property" });
    }

    const booking = await Booking.create({
      property: propertyId,
      student: req.user._id,
      visitDate,
      message,
    });

    res.status(201).json({ status: "success", data: booking });
  } catch (error) {
    // Handle duplicate booking
    if (error.code === 11000) {
      return res.status(409).json({ message: "You already have a booking for this property" });
    }
    next(error);
  }
};

// ── GET MY BOOKINGS (student) ─────────────────────────────────
export const getMyBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ student: req.user._id })
      .populate("property", "title city price images")
      .sort({ createdAt: -1 });

    res.status(200).json({
      status: "success",
      count: bookings.length,
      data: bookings,
    });
  } catch (error) {
    next(error);
  }
};

// ── GET BOOKINGS FOR MY PROPERTIES (owner) ────────────────────
export const getPropertyBookings = async (req, res, next) => {
  try {
    // Find all properties owned by this user
    const myProperties = await Property.find({ owner: req.user._id }).select("_id");
    const propertyIds = myProperties.map((p) => p._id);

    const bookings = await Booking.find({ property: { $in: propertyIds } })
      .populate("property", "title city price")
      .populate("student", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      status: "success",
      count: bookings.length,
      data: bookings,
    });
  } catch (error) {
    next(error);
  }
};

// ── UPDATE BOOKING STATUS (owner approves/rejects) ────────────
export const updateBookingStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const booking = await Booking.findById(req.params.id).populate("property");

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    // Only the property owner can approve or reject
    if (booking.property.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to update this booking" });
    }

    booking.status = status;
    await booking.save();

    res.status(200).json({ status: "success", data: booking });
  } catch (error) {
    next(error);
  }
};

// ── CANCEL BOOKING (student cancels their own) ────────────────
export const cancelBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    // Only the student who made the booking can cancel it
    if (booking.student.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to cancel this booking" });
    }

    booking.status = "cancelled";
    await booking.save();

    res.status(200).json({ status: "success", message: "Booking cancelled" });
  } catch (error) {
    next(error);
  }
};