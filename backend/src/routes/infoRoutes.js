import express from "express";
import {
  getSkillsData,
  addSkillData,
  deleteSkillData,
  getExperienceData,
  createExperienceData,
  deleteExperienceData,
  getStatsData,
} from "../controllers/infoController.js";
import { requireAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/skills", getSkillsData);
router.post("/skills", requireAdmin, addSkillData);
router.delete("/skills", requireAdmin, deleteSkillData);

router.get("/experience", getExperienceData);
router.post("/experience", requireAdmin, createExperienceData);
router.delete("/experience/:id", requireAdmin, deleteExperienceData);

router.get("/stats", getStatsData);

export default router;
