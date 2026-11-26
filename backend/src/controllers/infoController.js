import {
  getSkills,
  addSkill,
  deleteSkill,
  getExperience,
  createExperience,
  deleteExperience,
  getStats,
} from "../models/portfolioStore.js";

export const getSkillsData = async (_req, res) => {
  try {
    const skills = await getSkills();
    res.json(skills);
  } catch (error) {
    console.error("Error fetching skills:", error);
    res.status(500).json({ error: "Failed to fetch skills" });
  }
};

export const addSkillData = async (req, res) => {
  try {
    const { category, name, level } = req.body || {};
    if (!category || !name) {
      res.status(400).json({ error: "Category and skill name are required" });
      return;
    }
    const skills = await addSkill({ category, name, level });
    res.status(201).json({ message: "Skill saved", skills });
  } catch (error) {
    console.error("Error saving skill:", error);
    res.status(500).json({ error: "Failed to save skill" });
  }
};

export const deleteSkillData = async (req, res) => {
  try {
    const { category, name } = req.body || {};
    if (!category || !name) {
      res.status(400).json({ error: "Category and skill name are required" });
      return;
    }
    const skills = await deleteSkill({ category, name });
    res.json({ message: "Skill deleted", skills });
  } catch (error) {
    console.error("Error deleting skill:", error);
    res.status(500).json({ error: "Failed to delete skill" });
  }
};

export const getExperienceData = async (_req, res) => {
  try {
    const experience = await getExperience();
    res.json(experience);
  } catch (error) {
    console.error("Error fetching experience:", error);
    res.status(500).json({ error: "Failed to fetch experience" });
  }
};

export const createExperienceData = async (req, res) => {
  try {
    const { role, company, period, location, description, skills } = req.body || {};
    if (!role || !company || !period) {
      res.status(400).json({ error: "Role, company, and period are required" });
      return;
    }
    const created = await createExperience({
      role,
      company,
      period,
      location: location || "",
      description: description || "",
      skills: Array.isArray(skills) ? skills : [],
    });
    res.status(201).json({ message: "Experience added", experience: created });
  } catch (error) {
    console.error("Error creating experience:", error);
    res.status(500).json({ error: "Failed to add experience" });
  }
};

export const deleteExperienceData = async (req, res) => {
  try {
    const success = await deleteExperience(req.params.id);
    if (!success) {
      res.status(404).json({ error: "Experience entry not found" });
      return;
    }
    res.json({ message: "Experience deleted", id: req.params.id });
  } catch (error) {
    console.error("Error deleting experience:", error);
    res.status(500).json({ error: "Failed to delete experience" });
  }
};

export const getStatsData = async (_req, res) => {
  try {
    const stats = await getStats();
    res.json(stats);
  } catch (error) {
    console.error("Error fetching stats:", error);
    res.status(500).json({ error: "Failed to fetch stats" });
  }
};
