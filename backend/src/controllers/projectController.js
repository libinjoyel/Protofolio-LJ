import {
  getProjects as fetchProjects,
  getProjectById as fetchProjectById,
  createProject as addProject,
  updateProject as modifyProject,
  deleteProject as removeProject,
} from "../models/portfolioStore.js";

export const getProjects = async (_req, res) => {
  try {
    const projects = await fetchProjects();
    res.json(projects);
  } catch (error) {
    console.error("Error fetching projects:", error);
    res.status(500).json({ error: "Failed to fetch projects" });
  }
};

export const getProjectById = async (req, res) => {
  try {
    const id = req.params.id;
    const project = await fetchProjectById(id);
    if (!project) {
      res.status(404).json({ error: "Project not found" });
      return;
    }
    res.json(project);
  } catch (error) {
    console.error("Error fetching project:", error);
    res.status(500).json({ error: "Failed to fetch project" });
  }
};

export const createProject = async (req, res) => {
  try {
    const { title, desc, longDesc, category, tags, image, githubUrl, liveUrl, featured, highlights } = req.body || {};
    if (!title || !desc) {
      res.status(400).json({ error: "Title and description are required" });
      return;
    }

    const created = await addProject({
      title,
      desc,
      longDesc: longDesc || desc,
      category: category || "Full Stack",
      tags: Array.isArray(tags) ? tags : ["React", "JavaScript"],
      image: image || "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&auto=format&fit=crop&q=80",
      githubUrl: githubUrl || "https://github.com",
      liveUrl: liveUrl || "#",
      featured: Boolean(featured),
      highlights: Array.isArray(highlights) ? highlights : [],
    });

    res.status(201).json({
      message: "Project created successfully",
      project: created,
    });
  } catch (error) {
    console.error("Error creating project:", error);
    res.status(500).json({ error: "Failed to create project" });
  }
};

export const updateProject = async (req, res) => {
  try {
    const id = req.params.id;
    const updated = await modifyProject(id, req.body);
    if (!updated) {
      res.status(404).json({ error: "Project not found" });
      return;
    }
    res.json({
      message: "Project updated successfully",
      project: updated,
    });
  } catch (error) {
    console.error("Error updating project:", error);
    res.status(500).json({ error: "Failed to update project" });
  }
};

export const deleteProject = async (req, res) => {
  try {
    const id = req.params.id;
    const success = await removeProject(id);
    if (!success) {
      res.status(404).json({ error: "Project not found" });
      return;
    }
    res.json({ message: "Project deleted successfully", id });
  } catch (error) {
    console.error("Error deleting project:", error);
    res.status(500).json({ error: "Failed to delete project" });
  }
};
