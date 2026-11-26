import express from "express";
import { submitContact, getMessages } from "../controllers/contactController.js";
import { requireAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", submitContact);
router.get("/messages", requireAdmin, getMessages);

export default router;
