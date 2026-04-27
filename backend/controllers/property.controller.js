import Property from "../models/Property.js";

// ── GET ALL PROPERTIES ────────────────────────────────────────
export const getAllProperties = async (req, res, next) => {
  try {
    const { city, minPrice, maxPrice } = req.query;
    const filter = {};
    if (city) filter.city = new RegExp(city, "i");
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }
    const properties = await Property.find(filter)
      .populate("owner", "name email")
      .sort({ createdAt: -1 });
    res.status(200).json({ status: "success", count: properties.length, data: properties });
  } catch (error) {
    next(error);
  }
};

// ── GET SINGLE PROPERTY ───────────────────────────────────────
export const getProperty = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id)
      .populate("owner", "name email");
    if (!property) {
      return res.status(404).json({ message: "Property not found" });
    }
    res.status(200).json({ status: "success", data: property });
  } catch (error) {
    next(error);
  }
};

// ── CREATE PROPERTY ───────────────────────────────────────────
export const createProperty = async (req, res, next) => {
  try {
    // Get image URLs uploaded to Cloudinary
    const images = req.files ? req.files.map((f) => f.path) : [];

    // Handle both JSON and FormData formats
    let location;
    if (req.body.location) {
      // JSON format: { location: { lat, lng } }
      location = {
        lat: Number(req.body.location.lat),
        lng: Number(req.body.location.lng),
      };
    } else {
      // FormData format: location[lat], location[lng]
      location = {
        lat: Number(req.body["location[lat]"]),
        lng: Number(req.body["location[lng]"]),
      };
    }

    const property = await Property.create({
      ...req.body,
      location,
      images,
      owner: req.user._id,
    });

    res.status(201).json({ status: "success", data: property });
  } catch (error) {
    next(error);
  }
};

// ── UPDATE PROPERTY ───────────────────────────────────────────
export const updateProperty = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) {
      return res.status(404).json({ message: "Property not found" });
    }
    if (property.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to update this property" });
    }

    // Add new images if uploaded
    const newImages = req.files ? req.files.map((f) => f.path) : [];
    const images = [...property.images, ...newImages];

    const updated = await Property.findByIdAndUpdate(
      req.params.id,
      { ...req.body, images },
      { new: true, runValidators: true }
    );
    res.status(200).json({ status: "success", data: updated });
  } catch (error) {
    next(error);
  }
};

// ── DELETE PROPERTY ───────────────────────────────────────────
export const deleteProperty = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) {
      return res.status(404).json({ message: "Property not found" });
    }
    if (property.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to delete this property" });
    }
    await property.deleteOne();
    res.status(200).json({ status: "success", message: "Property deleted" });
  } catch (error) {
    next(error);
  }
};