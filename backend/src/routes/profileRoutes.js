import express from "express";
import { getProfile, updateProfile } from "../controllers/profileController.js";
import { requireAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", getProfile);
router.put("/", requireAdmin, updateProfile);

export default router;
