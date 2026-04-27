import express from "express";
const router = express.Router();

router.get("/", (req, res) => {
  res.json({ message: "Map routes working" });
});

export default router;