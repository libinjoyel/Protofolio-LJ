import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  User,
  FolderGit2,
  Layers,
  Mail,
  Eye,
  Save,
  ArrowLeft,
  Plus,
  Trash2,
  Edit2,
} from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ProfileCard from "../components/ProfileCard";
import { useToast } from "../components/Toast";
import { portfolioApi } from "../services/api";

const VALID_TABS = new Set(["profile", "projects", "skills", "messages", "preview"]);

const EditProfile = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useToast();

  const initialTab = searchParams.get("tab");
  const [activeTab, setActiveTabState] = useState(
    initialTab && VALID_TABS.has(initialTab) ? initialTab : "profile"
  );

  const setActiveTab = (tab) => {
    setActiveTabState(tab);
    setSearchParams(tab === "profile" ? {} : { tab }, { replace: true });
  };

  useEffect(() => {
    const tabParam = searchParams.get("tab");
    if (tabParam && VALID_TABS.has(tabParam)) {
      setActiveTabState(tabParam);
    }
  }, [searchParams]);

  const [profile, setProfile] = useState(() =>
    portfolioApi.getCachedProfile() || {
      name: "",
      title: "",
      tagline: "",
      description: "",
      image: "/profile.jpg",
      location: "",
      email: "",
      phone: "",
      github: "",
      linkedin: "",
      twitter: "",
      resumeUrl: "#",
      availability: "",
      experienceYears: 0,
      projectsCompleted: 0,
      satisfiedClients: 0,
    }
  );

  const [projects, setProjects] = useState(() => portfolioApi.getCachedProjects());
  const [skills, setSkills] = useState(() => portfolioApi.getCachedSkills());
  const [messages, setMessages] = useState([]);
  const [saving, setSaving] = useState(false);
  const [savingProject, setSavingProject] = useState(false);
  const [savingSkill, setSavingSkill] = useState(false);

  const [skillForm, setSkillForm] = useState({
    category: "Frontend Development",
    name: "",
    level: 85,
  });

  // New/Edit Project Modal state
  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [editingProjectId, setEditingProjectId] = useState(null);
  const [projectForm, setProjectForm] = useState({
    title: "",
    desc: "",
    longDesc: "",
    category: "Full Stack",
    tags: ["React", "TypeScript", "Node.js"],
    image: "",
    githubUrl: "https://github.com",
    liveUrl: "",
    featured: false,
    highlights: ["Interactive UI with real-time updates", "Robust REST API and database integration"],
  });
  const [thumbnailName, setThumbnailName] = useState("");
  const [tagsInput, setTagsInput] = useState("React, TypeScript, Node.js");
  const [highlightsInput, setHighlightsInput] = useState("Interactive UI with real-time updates\nRobust REST API and database integration");

  useEffect(() => {
    const fetchData = async () => {
      const valid = await portfolioApi.verifyAdminSession();
      if (!valid) {
        showToast("Admin session expired. Please log in again.", "error");
        navigate("/admin-secret", { replace: true });
        return;
      }

      const [profileRes, projRes, skillsRes, msgRes] = await Promise.allSettled([
        portfolioApi.getProfile(),
        portfolioApi.getProjects(),
        portfolioApi.getSkills(),
        portfolioApi.getContactMessages(),
      ]);

      if (profileRes.status === "fulfilled") {
        setProfile(profileRes.value);
      } else {
        console.error("Failed to load profile", profileRes.reason);
      }

      if (projRes.status === "fulfilled") {
        setProjects(projRes.value);
      } else {
        console.error("Failed to load projects", projRes.reason);
      }

      if (skillsRes.status === "fulfilled") {
        setSkills(skillsRes.value);
      } else {
        console.error("Failed to load skills", skillsRes.reason);
      }

      if (msgRes.status === "fulfilled") {
        setMessages(msgRes.value);
      } else {
        console.error("Failed to load messages", msgRes.reason);
      }

      if (
        profileRes.status === "rejected" ||
        projRes.status === "rejected" ||
        skillsRes.status === "rejected" ||
        msgRes.status === "rejected"
      ) {
        showToast("Could not load saved data from database. Check backend server.", "error");
      }
    };
    fetchData();
  }, [navigate, showToast]);

  const handleProfileChange = (field, value) => {
    setProfile((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSaveProfile = async () => {
    try {
      setSaving(true);
      const updated = await portfolioApi.updateProfile(profile);
      setProfile(updated);
      showToast("Profile details updated successfully across the site!", "success");
    } catch (err) {
      showToast(err.message || "Failed to update profile", "error");
    } finally {
      setSaving(false);
    }
  };

  const openNewProjectModal = () => {
    setEditingProjectId(null);
    setProjectForm({
      title: "",
      desc: "",
      longDesc: "",
      category: "Full Stack",
      tags: ["React", "TypeScript", "Node.js"],
      image: "",
      githubUrl: "https://github.com",
      liveUrl: "",
      featured: false,
      highlights: ["Interactive UI with real-time updates", "Robust REST API and database integration"],
    });
    setThumbnailName("");
    setTagsInput("React, TypeScript, Node.js");
    setHighlightsInput("Interactive UI with real-time updates\nRobust REST API and database integration");
    setProjectModalOpen(true);
  };

  const openEditProjectModal = (p) => {
    setEditingProjectId(p.id);
    setProjectForm({
      title: p.title,
      desc: p.desc,
      longDesc: p.longDesc || p.desc,
      category: p.category,
      tags: p.tags,
      image: p.image,
      githubUrl: p.githubUrl,
      liveUrl: p.liveUrl,
      featured: p.featured,
      highlights: p.highlights || [],
    });
    setThumbnailName("");
    setTagsInput(p.tags.join(", "));
    setHighlightsInput((p.highlights || []).join("\n"));
    setProjectModalOpen(true);
  };

  const compressImageFile = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Failed to read the selected image file."));
      reader.onload = () => {
        const dataUrl = reader.result;
        if (typeof dataUrl !== "string") {
          reject(new Error("Invalid image data."));
          return;
        }
        // Keep small files (< 150 KB) or SVGs/GIFs as-is
        if (file.size <= 150 * 1024 || file.type === "image/svg+xml" || file.type === "image/gif") {
          resolve(dataUrl);
          return;
        }
        const img = new Image();
        img.onerror = () => resolve(dataUrl);
        img.onload = () => {
          const maxWidth = 1200;
          const scale = img.width > maxWidth ? maxWidth / img.width : 1;
          const canvas = document.createElement("canvas");
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            resolve(dataUrl);
            return;
          }
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL("image/webp", 0.82));
        };
        img.src = dataUrl;
      };
      reader.readAsDataURL(file);
    });

  const handleThumbnailFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showToast("Please select a valid image file.", "error");
      e.target.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      showToast("Image must be 10 MB or smaller.", "error");
      e.target.value = "";
      return;
    }

    try {
      const optimizedUrl = await compressImageFile(file);
      setProjectForm((prev) => ({ ...prev, image: optimizedUrl }));
      setThumbnailName(file.name);
    } catch (err) {
      showToast(err.message || "Failed to read the selected image file.", "error");
    }
  };

  const handleSaveProject = async (e) => {
    e.preventDefault();
    if (savingProject) return;
    if (!projectForm.title || !projectForm.desc) {
      showToast("Please provide at least a project title and summary.", "error");
      return;
    }

    const parsedTags = tagsInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    const parsedHighlights = highlightsInput
      .split("\n")
      .map((h) => h.trim())
      .filter(Boolean);

    const projectPayload = {
      ...projectForm,
      tags: parsedTags.length > 0 ? parsedTags : ["React", "Node.js"],
      highlights: parsedHighlights,
    };

    try {
      setSavingProject(true);
      if (editingProjectId) {
        const updated = await portfolioApi.updateProject(editingProjectId, projectPayload);
        setProjects((prev) => prev.map((p) => (p.id === editingProjectId ? updated : p)));
        showToast("Project successfully modified!", "success");
      } else {
        const created = await portfolioApi.createProject(projectPayload);
        setProjects((prev) => [created, ...prev]);
        showToast("New project added to portfolio!", "success");
      }
      setProjectModalOpen(false);
    } catch (err) {
      showToast(err.message || "Failed to save project", "error");
    } finally {
      setSavingProject(false);
    }
  };

  const handleDeleteProject = async (id, title) => {
    if (window.confirm(`Are you sure you want to delete "${title}"?`)) {
      try {
        await portfolioApi.deleteProject(id);
        setProjects((prev) => prev.filter((p) => p.id !== id));
        showToast(`Project "${title}" deleted.`, "success");
      } catch (err) {
        showToast(err.message || "Failed to delete project", "error");
      }
    }
  };

  const handleAvatarFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showToast("Please select a valid image file.", "error");
      e.target.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      showToast("Image must be 10 MB or smaller.", "error");
      e.target.value = "";
      return;
    }

    try {
      const optimizedUrl = await compressImageFile(file);
      handleProfileChange("image", optimizedUrl);
      showToast("Avatar selected. Click 'Save Profile' to save it to the dashboard.", "info");
    } catch (err) {
      showToast(err.message || "Failed to read the selected avatar image.", "error");
    }
  };

  const handleAddSkill = async (e) => {
    e.preventDefault();
    if (savingSkill) return;
    if (!skillForm.category.trim() || !skillForm.name.trim()) {
      showToast("Please provide both a category and skill name.", "error");
      return;
    }
    try {
      setSavingSkill(true);
      const updated = await portfolioApi.addSkill({
        category: skillForm.category.trim(),
        name: skillForm.name.trim(),
        level: Number(skillForm.level) || 0,
      });
      setSkills(updated);
      setSkillForm((prev) => ({ ...prev, name: "", level: 85 }));
      showToast("Skill saved to dashboard!", "success");
    } catch (err) {
      showToast(err.message || "Failed to save skill", "error");
    } finally {
      setSavingSkill(false);
    }
  };

  const handleDeleteSkill = async (category, name) => {
    try {
      const updated = await portfolioApi.deleteSkill(category, name);
      setSkills(updated);
      showToast(`Skill "${name}" removed.`, "success");
    } catch (err) {
      showToast(err.message || "Failed to delete skill", "error");
    }
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <Navbar />

      <main style={{ flex: 1, padding: "50px 24px 80px", maxWidth: "1100px", margin: "0 auto", width: "100%" }}>
        {/* Top Header */}
        <div style={{ marginBottom: "32px" }}>
          <button
            className="ghost"
            onClick={() => navigate("/")}
            style={{ marginBottom: "16px", padding: "6px 12px", display: "inline-flex", gap: "6px" }}
          >
            <ArrowLeft size={16} />
            <span>Return to Portfolio</span>
          </button>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-end",
              flexWrap: "wrap",
              gap: "20px",
            }}
          >
            <div>
              <h1 style={{ fontSize: "clamp(2rem, 4vw, 2.8rem)", marginBottom: "8px" }}>Portfolio Admin CMS</h1>
              <p style={{ color: "var(--text-secondary)", fontSize: "1rem" }}>
                Update bio credentials, manage showcased works, and view inbound client inquiries.
              </p>
            </div>

            {activeTab === "profile" && (
              <button className="primary" onClick={handleSaveProfile} disabled={saving}>
                <Save size={16} />
                <span>{saving ? "Saving Changes..." : "Save Profile"}</span>
              </button>
            )}
          </div>
        </div>

        {/* Tab Navigation */}
        <div
          className="glass-panel"
          style={{
            padding: "8px",
            display: "flex",
            gap: "8px",
            marginBottom: "32px",
            overflowX: "auto",
          }}
        >
          <button
            className={activeTab === "profile" ? "primary" : "ghost"}
            onClick={() => setActiveTab("profile")}
            style={{ padding: "10px 18px", fontSize: "0.9rem", borderRadius: "10px" }}
          >
            <User size={16} />
            <span>Profile Details</span>
          </button>

          <button
            className={activeTab === "projects" ? "primary" : "ghost"}
            onClick={() => setActiveTab("projects")}
            style={{ padding: "10px 18px", fontSize: "0.9rem", borderRadius: "10px" }}
          >
            <FolderGit2 size={16} />
            <span>Manage Projects ({projects.length})</span>
          </button>

          <button
            className={activeTab === "skills" ? "primary" : "ghost"}
            onClick={() => setActiveTab("skills")}
            style={{ padding: "10px 18px", fontSize: "0.9rem", borderRadius: "10px" }}
          >
            <Layers size={16} />
            <span>Skills ({skills.reduce((acc, c) => acc + c.skills.length, 0)})</span>
          </button>

          <button
            className={activeTab === "messages" ? "primary" : "ghost"}
            onClick={() => setActiveTab("messages")}
            style={{ padding: "10px 18px", fontSize: "0.9rem", borderRadius: "10px" }}
          >
            <Mail size={16} />
            <span>Contact Messages ({messages.length})</span>
          </button>

          <button
            className={activeTab === "preview" ? "primary" : "ghost"}
            onClick={() => setActiveTab("preview")}
            style={{ padding: "10px 18px", fontSize: "0.9rem", borderRadius: "10px" }}
          >
            <Eye size={16} />
            <span>Live Preview</span>
          </button>
        </div>

        {/* ==========================================================================
            TAB 1: PROFILE DETAILS
            ========================================================================== */}
        {activeTab === "profile" && (
          <div className="glass-panel" style={{ padding: "36px" }}>
            <h2 style={{ fontSize: "1.4rem", marginBottom: "24px", color: "var(--text-primary)" }}>
              Core Profile Information
            </h2>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                gap: "20px",
                marginBottom: "20px",
              }}
            >
              <div>
                <label>Full Name</label>
                <input
                  type="text"
                  value={profile.name}
                  onChange={(e) => handleProfileChange("name", e.target.value)}
                  placeholder="Your Full Name"
                />
              </div>

              <div>
                <label>Professional Title</label>
                <input
                  type="text"
                  value={profile.title}
                  onChange={(e) => handleProfileChange("title", e.target.value)}
                  placeholder="e.g. Full Stack Engineer"
                />
              </div>

              <div>
                <label>Location</label>
                <input
                  type="text"
                  value={profile.location}
                  onChange={(e) => handleProfileChange("location", e.target.value)}
                  placeholder="City, Country"
                />
              </div>
            </div>

            <div style={{ marginBottom: "20px" }}>
              <label>Catchy Tagline</label>
              <input
                type="text"
                value={profile.tagline}
                onChange={(e) => handleProfileChange("tagline", e.target.value)}
                placeholder="A one-line punchy value proposition"
              />
            </div>

            <div style={{ marginBottom: "20px" }}>
              <label>Biography / About Me</label>
              <textarea
                value={profile.description}
                onChange={(e) => handleProfileChange("description", e.target.value)}
                placeholder="Comprehensive summary of experience and passions"
                rows={4}
              />
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
                gap: "20px",
                marginBottom: "20px",
              }}
            >
              <div>
                <label htmlFor="profile-avatar-file">Avatar Photo (from your files)</label>
                <input
                  id="profile-avatar-file"
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarFileChange}
                  style={{ padding: "10px 14px", cursor: "pointer" }}
                />
                {profile.image && (
                  <div
                    style={{
                      marginTop: "10px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "12px",
                      padding: "8px 12px",
                      borderRadius: "10px",
                      background: "rgba(11, 17, 30, 0.7)",
                      border: "1px solid var(--card-border)",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                      <img
                        src={profile.image}
                        alt="Avatar preview"
                        style={{ width: "42px", height: "42px", objectFit: "cover", borderRadius: "50%" }}
                      />
                      <span style={{ fontSize: "0.82rem", color: "var(--text-secondary)" }}>
                        Current avatar
                      </span>
                    </div>
                    {profile.image !== "/profile.jpg" && (
                      <button
                        type="button"
                        className="ghost"
                        style={{ padding: "4px 10px", fontSize: "0.78rem" }}
                        onClick={() => handleProfileChange("image", "/profile.jpg")}
                      >
                        Reset
                      </button>
                    )}
                  </div>
                )}
              </div>

              <div>
                <label>Availability Badge Text</label>
                <input
                  type="text"
                  value={profile.availability}
                  onChange={(e) => handleProfileChange("availability", e.target.value)}
                  placeholder="e.g. Available for New Opportunities"
                />
              </div>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                gap: "20px",
                marginBottom: "28px",
              }}
            >
              <div>
                <label>Years of Experience</label>
                <input
                  type="number"
                  value={profile.experienceYears}
                  onChange={(e) => handleProfileChange("experienceYears", Number(e.target.value))}
                />
              </div>

              <div>
                <label>Completed Projects Count</label>
                <input
                  type="number"
                  value={profile.projectsCompleted}
                  onChange={(e) => handleProfileChange("projectsCompleted", Number(e.target.value))}
                />
              </div>

              <div>
                <label>Satisfied Clients Count</label>
                <input
                  type="number"
                  value={profile.satisfiedClients}
                  onChange={(e) => handleProfileChange("satisfiedClients", Number(e.target.value))}
                />
              </div>
            </div>

            <h3 style={{ fontSize: "1.15rem", marginBottom: "16px", color: "var(--cyan-accent)" }}>
              Contact & Social Presence
            </h3>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
                gap: "20px",
                marginBottom: "32px",
              }}
            >
              <div>
                <label>Public Contact Email</label>
                <input
                  type="email"
                  value={profile.email}
                  onChange={(e) => handleProfileChange("email", e.target.value)}
                />
              </div>

              <div>
                <label>Phone Number</label>
                <input
                  type="text"
                  value={profile.phone}
                  onChange={(e) => handleProfileChange("phone", e.target.value)}
                />
              </div>

              <div>
                <label>GitHub Profile Link</label>
                <input
                  type="url"
                  value={profile.github}
                  onChange={(e) => handleProfileChange("github", e.target.value)}
                />
              </div>

              <div>
                <label>LinkedIn Profile Link</label>
                <input
                  type="url"
                  value={profile.linkedin}
                  onChange={(e) => handleProfileChange("linkedin", e.target.value)}
                />
              </div>

              <div>
                <label>Twitter / X Link</label>
                <input
                  type="url"
                  value={profile.twitter}
                  onChange={(e) => handleProfileChange("twitter", e.target.value)}
                />
              </div>

              <div>
                <label>Resume Download URL</label>
                <input
                  type="text"
                  value={profile.resumeUrl}
                  onChange={(e) => handleProfileChange("resumeUrl", e.target.value)}
                />
              </div>
            </div>

            <div style={{ display: "flex", gap: "12px", justifyContent: "flex-end" }}>
              <button className="secondary" onClick={() => navigate("/")}>
                Cancel
              </button>
              <button className="primary" onClick={handleSaveProfile} disabled={saving}>
                <Save size={16} />
                <span>{saving ? "Saving Changes..." : "Save Profile"}</span>
              </button>
            </div>
          </div>
        )}

        {/* ==========================================================================
            TAB 2: MANAGE PROJECTS
            ========================================================================== */}
        {activeTab === "projects" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
              <h2 style={{ fontSize: "1.4rem", margin: 0 }}>Project Showcase Directory</h2>
              <button className="primary" onClick={openNewProjectModal}>
                <Plus size={16} />
                <span>Create New Project</span>
              </button>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              {projects.map((proj) => (
                <div
                  key={proj.id}
                  className="glass-panel"
                  style={{
                    padding: "20px 24px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    flexWrap: "wrap",
                    gap: "18px",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
                    <img
                      src={proj.image}
                      alt={proj.title}
                      style={{ width: "80px", height: "60px", objectFit: "cover", borderRadius: "8px" }}
                    />
                    <div>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
                        <h3 style={{ fontSize: "1.1rem", margin: 0 }}>{proj.title}</h3>
                        <span className="badge" style={{ background: "rgba(6, 182, 212, 0.15)", color: "#67e8f9", fontSize: "0.74rem" }}>
                          {proj.category}
                        </span>
                        {proj.featured && (
                          <span className="badge" style={{ background: "rgba(244, 63, 94, 0.2)", color: "#fda4af", fontSize: "0.74rem" }}>
                            Featured
                          </span>
                        )}
                      </div>
                      <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem", margin: 0, maxWidth: "520px" }}>
                        {proj.desc}
                      </p>
                    </div>
                  </div>

                  <div style={{ display: "flex", gap: "8px" }}>
                    <button
                      className="secondary"
                      style={{ padding: "8px 14px", fontSize: "0.85rem" }}
                      onClick={() => openEditProjectModal(proj)}
                    >
                      <Edit2 size={14} />
                      <span>Edit</span>
                    </button>
                    <button
                      className="danger"
                      style={{ padding: "8px 14px", fontSize: "0.85rem" }}
                      onClick={() => handleDeleteProject(proj.id, proj.title)}
                    >
                      <Trash2 size={14} />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==========================================================================
            TAB 3: MANAGE SKILLS
            ========================================================================== */}
        {activeTab === "skills" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
            <div className="glass-panel" style={{ padding: "28px" }}>
              <h2 style={{ fontSize: "1.3rem", marginBottom: "18px" }}>Add Skill to Dashboard</h2>
              <form onSubmit={handleAddSkill}>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                    gap: "16px",
                    marginBottom: "16px",
                  }}
                >
                  <div>
                    <label>Category</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Frontend Development"
                      value={skillForm.category}
                      onChange={(e) => setSkillForm({ ...skillForm, category: e.target.value })}
                    />
                  </div>
                  <div>
                    <label>Skill Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. React, PostgreSQL"
                      value={skillForm.name}
                      onChange={(e) => setSkillForm({ ...skillForm, name: e.target.value })}
                    />
                  </div>
                  <div>
                    <label>Proficiency ({skillForm.level}%)</label>
                    <input
                      type="number"
                      min="1"
                      max="100"
                      value={skillForm.level}
                      onChange={(e) => setSkillForm({ ...skillForm, level: Number(e.target.value) })}
                    />
                  </div>
                </div>
                <div style={{ display: "flex", justifyContent: "flex-end" }}>
                  <button type="submit" className="primary" disabled={savingSkill}>
                    <Plus size={16} />
                    <span>{savingSkill ? "Saving..." : "Add Skill"}</span>
                  </button>
                </div>
              </form>
            </div>

            {skills.length === 0 ? (
              <div className="glass-panel" style={{ padding: "40px", textAlign: "center", color: "var(--text-muted)" }}>
                No skills added yet. Add skills above to show them in the Skills & Core Stack section on the dashboard.
              </div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "20px" }}>
                {skills.map((cat) => (
                  <div key={cat.category} className="glass-panel" style={{ padding: "22px" }}>
                    <h3 style={{ fontSize: "1.1rem", marginBottom: "14px" }}>{cat.category}</h3>
                    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                      {cat.skills.map((sk) => (
                        <div
                          key={sk.name}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            padding: "8px 12px",
                            borderRadius: "8px",
                            background: "rgba(11, 17, 30, 0.7)",
                            border: "1px solid var(--card-border)",
                          }}
                        >
                          <div>
                            <span style={{ fontWeight: 600, fontSize: "0.9rem" }}>{sk.name}</span>
                            <span style={{ marginLeft: "10px", color: "var(--cyan-accent)", fontSize: "0.82rem" }}>
                              {sk.level}%
                            </span>
                          </div>
                          <button
                            type="button"
                            className="danger"
                            style={{ padding: "5px 10px", fontSize: "0.78rem" }}
                            onClick={() => handleDeleteSkill(cat.category, sk.name)}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ==========================================================================
            TAB 4: CONTACT MESSAGES
            ========================================================================== */}
        {activeTab === "messages" && (
          <div>
            <h2 style={{ fontSize: "1.4rem", marginBottom: "20px" }}>Inbound Client Messages</h2>

            {messages.length === 0 ? (
              <div className="glass-panel" style={{ padding: "40px", textAlign: "center", color: "var(--text-muted)" }}>
                No messages received yet. Submit a message through the contact form to test it!
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                {messages.map((msg) => (
                  <div key={msg.id} className="glass-panel" style={{ padding: "24px" }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        marginBottom: "12px",
                        flexWrap: "wrap",
                        gap: "8px",
                      }}
                    >
                      <div>
                        <h3 style={{ fontSize: "1.15rem", marginBottom: "2px" }}>{msg.subject}</h3>
                        <div style={{ fontSize: "0.88rem", color: "var(--cyan-accent)" }}>
                          From: <strong style={{ color: "var(--text-primary)" }}>{msg.name}</strong> ({msg.email})
                        </div>
                      </div>
                      <div
                        className="badge"
                        style={{
                          background: "rgba(255, 255, 255, 0.05)",
                          color: "var(--text-muted)",
                          fontFamily: "var(--font-mono)",
                          fontSize: "0.78rem",
                        }}
                      >
                        {new Date(msg.createdAt).toLocaleDateString()}
                      </div>
                    </div>

                    <p style={{ color: "var(--text-secondary)", fontSize: "0.93rem", lineHeight: 1.6, background: "rgba(7, 10, 18, 0.4)", padding: "14px", borderRadius: "10px" }}>
                      "{msg.message}"
                    </p>

                    <div style={{ marginTop: "14px" }}>
                      <a
                        href={`mailto:${msg.email}?subject=Re: ${encodeURIComponent(msg.subject)}`}
                        className="btn btn-secondary"
                        style={{ padding: "6px 14px", fontSize: "0.82rem" }}
                      >
                        <Mail size={14} />
                        <span>Reply via Email</span>
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ==========================================================================
            TAB 4: LIVE PREVIEW
            ========================================================================== */}
        {activeTab === "preview" && (
          <div style={{ maxWidth: "460px", margin: "0 auto" }}>
            <div style={{ textAlign: "center", marginBottom: "20px", color: "var(--text-muted)", fontSize: "0.9rem" }}>
              Live rendering of your interactive Profile Card with current edits:
            </div>
            <ProfileCard profile={profile} />
          </div>
        )}
      </main>

      {/* ==========================================================================
          MODAL: ADD / EDIT PROJECT
          ========================================================================== */}
      {projectModalOpen && (
        <div className="modal-overlay" onClick={() => setProjectModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ fontSize: "1.4rem", marginBottom: "20px" }}>
              {editingProjectId ? "Modify Project" : "Add New Project"}
            </h2>

            <form onSubmit={handleSaveProject}>
              <div style={{ marginBottom: "16px" }}>
                <label>Project Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. ApexCloud Storage"
                  value={projectForm.title}
                  onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "16px" }}>
                <div>
                  <label>Category</label>
                  <select
                    value={projectForm.category}
                    onChange={(e) => setProjectForm({ ...projectForm, category: e.target.value })}
                  >
                    <option value="Full Stack">Full Stack</option>
                    <option value="Frontend">Frontend</option>
                    <option value="Backend">Backend</option>
                    <option value="Mobile">Mobile</option>
                  </select>
                </div>

                <div>
                  <label>Featured on Home?</label>
                  <select
                    value={projectForm.featured ? "true" : "false"}
                    onChange={(e) => setProjectForm({ ...projectForm, featured: e.target.value === "true" })}
                  >
                    <option value="true">Yes — Show on Home</option>
                    <option value="false">No — Catalog Only</option>
                  </select>
                </div>
              </div>

              <div style={{ marginBottom: "16px" }}>
                <label>Short Summary *</label>
                <input
                  type="text"
                  required
                  placeholder="One sentence describing the core purpose"
                  value={projectForm.desc}
                  onChange={(e) => setProjectForm({ ...projectForm, desc: e.target.value })}
                />
              </div>

              <div style={{ marginBottom: "16px" }}>
                <label>Detailed Architecture Description</label>
                <textarea
                  placeholder="In-depth explanation of technical approach and problem solved..."
                  value={projectForm.longDesc}
                  onChange={(e) => setProjectForm({ ...projectForm, longDesc: e.target.value })}
                  rows={3}
                />
              </div>

              <div style={{ marginBottom: "16px" }}>
                <label htmlFor="project-thumbnail-file">Thumbnail Image (from your files)</label>
                <input
                  id="project-thumbnail-file"
                  type="file"
                  accept="image/*"
                  onChange={handleThumbnailFileChange}
                  style={{ padding: "10px 14px", cursor: "pointer" }}
                />
                {projectForm.image && (
                  <div
                    style={{
                      marginTop: "10px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "12px",
                      padding: "8px 12px",
                      borderRadius: "10px",
                      background: "rgba(11, 17, 30, 0.7)",
                      border: "1px solid var(--card-border)",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "10px", minWidth: 0 }}>
                      <img
                        src={projectForm.image}
                        alt="Thumbnail preview"
                        style={{ width: "56px", height: "42px", objectFit: "cover", borderRadius: "6px", flexShrink: 0 }}
                      />
                      <span
                        style={{
                          fontSize: "0.82rem",
                          color: "var(--text-secondary)",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {thumbnailName || "Selected thumbnail"}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="ghost"
                      style={{ padding: "4px 10px", fontSize: "0.78rem", flexShrink: 0 }}
                      onClick={() => {
                        setProjectForm((prev) => ({ ...prev, image: "" }));
                        setThumbnailName("");
                      }}
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>

              <div style={{ marginBottom: "16px" }}>
                <label>Tech Stack Tags (comma separated)</label>
                <input
                  type="text"
                  placeholder="React, TypeScript, Node.js, Express"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                />
              </div>

              <div style={{ marginBottom: "16px" }}>
                <label>Key Features / Highlights (one per line)</label>
                <textarea
                  placeholder="Real-time WebSocket synchronization&#10;Stripe payment gateway integration"
                  value={highlightsInput}
                  onChange={(e) => setHighlightsInput(e.target.value)}
                  rows={3}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "24px" }}>
                <div>
                  <label>Live URL</label>
                  <input
                    type="text"
                    placeholder="https://..."
                    value={projectForm.liveUrl}
                    onChange={(e) => setProjectForm({ ...projectForm, liveUrl: e.target.value })}
                  />
                </div>

                <div>
                  <label>GitHub Repository URL</label>
                  <input
                    type="text"
                    placeholder="https://github.com/..."
                    value={projectForm.githubUrl}
                    onChange={(e) => setProjectForm({ ...projectForm, githubUrl: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ display: "flex", gap: "12px", justifyContent: "flex-end" }}>
                <button type="button" className="secondary" onClick={() => setProjectModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="primary" disabled={savingProject}>
                  {savingProject
                    ? "Saving..."
                    : editingProjectId
                    ? "Update Project"
                    : "Add Project"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <Footer profile={profile} />
    </div>
  );
};

export default EditProfile;
