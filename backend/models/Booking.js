import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    property: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Property",
      required: [true, "Property is required"],
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Student is required"],
    },
    visitDate: {
      type: Date,
      required: [true, "Visit date is required"],
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "cancelled"],
      default: "pending",
    },
    message: {
      type: String,
      maxlength: [500, "Message cannot exceed 500 characters"],
      trim: true,
    },
  },
  { timestamps: true }
);

// Prevent student from booking same property twice
bookingSchema.index({ property: 1, student: 1 }, { unique: true });

const Booking = mongoose.model("Booking", bookingSchema);

export default Booking;