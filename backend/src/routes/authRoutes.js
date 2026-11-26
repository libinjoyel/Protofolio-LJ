import express from "express";
import { loginAdmin, verifyAdmin } from "../controllers/authController.js";
import { requireAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/login", loginAdmin);
router.get("/verify", requireAdmin, verifyAdmin);

export default router;
