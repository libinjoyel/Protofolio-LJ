import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Plus, ArrowLeft, Filter, FolderGit2 } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ProjectCard from "../components/ProjectCard";
import ProjectModal from "../components/ProjectModal";
import { portfolioApi } from "../services/api";
import { useAdminAuth } from "../hooks/useAdminAuth";

const Projects = () => {
  const navigate = useNavigate();
  const isAdmin = useAdminAuth();

  const [projects, setProjects] = useState(() => portfolioApi.getCachedProjects());
  const [profile, setProfile] = useState(() => portfolioApi.getCachedProfile());
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProject, setSelectedProject] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      const [projRes, profileRes] = await Promise.allSettled([
        portfolioApi.getProjects(),
        portfolioApi.getProfile(),
      ]);

      if (projRes.status === "fulfilled") setProjects(projRes.value);
      else console.error("Failed to load projects", projRes.reason);

      if (profileRes.status === "fulfilled") setProfile(profileRes.value);
      else console.error("Failed to load profile", profileRes.reason);
    };
    fetchData();
  }, []);

  const categories = ["All", "Full Stack", "Frontend", "Backend"];

  // Filter projects based on category and search query
  const filteredProjects = projects.filter((project) => {
    const matchesCategory = selectedCategory === "All" || project.category === selectedCategory;
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      q === "" ||
      project.title.toLowerCase().includes(q) ||
      project.desc.toLowerCase().includes(q) ||
      project.tags.some((t) => t.toLowerCase().includes(q));
    return matchesCategory && matchesSearch;
  });

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <Navbar />

      <main style={{ flex: 1, padding: "50px 24px 80px", maxWidth: "1240px", margin: "0 auto", width: "100%" }}>
        {/* Header Breadcrumb & Title */}
        <div style={{ marginBottom: "36px" }}>
          <button
            className="ghost"
            onClick={() => navigate("/")}
            style={{ marginBottom: "16px", padding: "6px 12px", display: "inline-flex", gap: "6px" }}
          >
            <ArrowLeft size={16} />
            <span>Back to Home</span>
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
              <div className="badge" style={{ background: "rgba(99, 102, 241, 0.15)", color: "#a5b4fc", marginBottom: "8px" }}>
                <FolderGit2 size={14} />
                <span>Portfolio Catalog</span>
              </div>
              <h1 style={{ fontSize: "clamp(2rem, 4vw, 2.8rem)", marginBottom: "8px" }}>My Projects</h1>
              <p style={{ color: "var(--text-secondary)", fontSize: "1rem" }}>
                Explore production web applications, open-source utilities, and architectural prototypes.
              </p>
            </div>

            {isAdmin && (
              <button className="primary" onClick={() => navigate("/edit?tab=projects")}>
                <Plus size={16} />
                <span>Add / Manage Projects</span>
              </button>
            )}
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div
          className="glass-panel"
          style={{
            padding: "16px 20px",
            marginBottom: "36px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "16px",
          }}
        >
          {/* Category Tabs */}
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={selectedCategory === cat ? "primary" : "secondary"}
                style={{
                  padding: "8px 16px",
                  fontSize: "0.85rem",
                  borderRadius: "var(--radius-full)",
                }}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div style={{ position: "relative", minWidth: "260px", maxWidth: "340px", width: "100%" }}>
            <Search
              size={18}
              color="var(--text-muted)"
              style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)" }}
            />
            <input
              type="text"
              placeholder="Search by title, tech (e.g. React)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                paddingLeft: "42px",
                paddingRight: "16px",
                paddingTop: "10px",
                paddingBottom: "10px",
                marginBottom: 0,
                fontSize: "0.9rem",
              }}
            />
          </div>
        </div>

        {/* Results Counter */}
        <div style={{ marginBottom: "24px", color: "var(--text-muted)", fontSize: "0.9rem" }}>
          Showing <span style={{ color: "var(--text-primary)", fontWeight: 700 }}>{filteredProjects.length}</span> of{" "}
          {projects.length} projects
        </div>

        {/* Projects Grid */}
        {filteredProjects.length > 0 ? (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(330px, 1fr))",
              gap: "28px",
            }}
          >
            {filteredProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onViewDetails={(proj) => setSelectedProject(proj)}
              />
            ))}
          </div>
        ) : (
          <div
            className="glass-panel"
            style={{
              textAlign: "center",
              padding: "60px 20px",
              color: "var(--text-secondary)",
            }}
          >
            <Filter size={40} color="var(--primary)" style={{ margin: "0 auto 16px", opacity: 0.6 }} />
            <h3 style={{ fontSize: "1.3rem", marginBottom: "8px" }}>No projects match your filter</h3>
            <p style={{ maxWidth: "400px", margin: "0 auto 20px", fontSize: "0.95rem" }}>
              Try adjusting your search query or reset the category filter to see all projects.
            </p>
            <button
              className="secondary"
              onClick={() => {
                setSelectedCategory("All");
                setSearchQuery("");
              }}
            >
              Reset Filters
            </button>
          </div>
        )}
      </main>

      {/* Project Details Modal */}
      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />

      <Footer profile={profile} />
    </div>
  );
};

export default Projects;
