import React from "react";
import { X, ExternalLink, CheckCircle2 } from "lucide-react";
import { GithubIcon } from "./SocialIcons";

const ProjectModal = ({ project, onClose }) => {
  if (!project) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        {/* Close Button */}
        <button
          onClick={onClose}
          className="ghost"
          style={{
            position: "absolute",
            top: "20px",
            right: "20px",
            padding: "8px",
            borderRadius: "50%",
          }}
          aria-label="Close Modal"
        >
          <X size={20} />
        </button>

        {/* Project Thumbnail Image */}
        <div style={{ position: "relative", borderRadius: "14px", overflow: "hidden", marginBottom: "20px" }}>
          <img
            src={project.image}
            alt={project.title}
            style={{ width: "100%", height: "240px", objectFit: "cover" }}
          />
          <span
            className="badge"
            style={{
              position: "absolute",
              top: "14px",
              left: "14px",
              background: "rgba(10, 15, 29, 0.85)",
              backdropFilter: "blur(8px)",
              color: "var(--cyan-accent)",
              borderColor: "rgba(6, 182, 212, 0.3)",
            }}
          >
            {project.category}
          </span>
        </div>

        {/* Title */}
        <h2 style={{ fontSize: "1.6rem", marginBottom: "10px" }}>{project.title}</h2>

        {/* Technologies */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "18px" }}>
          {project.tags.map((tag, idx) => (
            <span key={idx} className="tech-tag">
              #{tag}
            </span>
          ))}
        </div>

        {/* Long description or summary */}
        <p style={{ color: "var(--text-secondary)", fontSize: "0.98rem", marginBottom: "20px", lineHeight: 1.7 }}>
          {project.longDesc || project.desc}
        </p>

        {/* Highlights */}
        {project.highlights && project.highlights.length > 0 && (
          <div style={{ marginBottom: "24px" }}>
            <h4 style={{ fontSize: "1rem", color: "var(--text-primary)", marginBottom: "10px" }}>Key Highlights:</h4>
            <ul style={{ listStyle: "none", padding: 0, display: "flex", flexDirection: "column", gap: "8px" }}>
              {project.highlights.map((h, i) => (
                <li key={i} style={{ display: "flex", alignItems: "flex-start", gap: "10px", fontSize: "0.9rem", color: "var(--text-secondary)" }}>
                  <CheckCircle2 size={16} color="#10b981" style={{ flexShrink: 0, marginTop: "4px" }} />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Actions */}
        <div style={{ display: "flex", gap: "12px", paddingTop: "12px", borderTop: "1px solid var(--card-border)" }}>
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noreferrer"
              className="btn btn-primary"
              style={{ flex: 1 }}
            >
              <span>Live Demonstration</span>
              <ExternalLink size={16} />
            </a>
          )}
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="btn btn-secondary"
              style={{ flex: 1 }}
            >
              <GithubIcon size={16} />
              <span>Source Code</span>
            </a>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProjectModal;
