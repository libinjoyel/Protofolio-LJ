import React from "react";
import { ExternalLink, Eye } from "lucide-react";
import { GithubIcon } from "./SocialIcons";

const ProjectCard = ({ project, onViewDetails }) => {
  return (
    <div
      className="glass-panel glass-panel-hover"
      style={{
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        position: "relative",
      }}
    >
      {/* Thumbnail */}
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "190px",
          overflow: "hidden",
          cursor: onViewDetails ? "pointer" : "default",
        }}
        onClick={() => onViewDetails && onViewDetails(project)}
      >
        <img
          src={project.image}
          alt={project.title}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transition: "transform 0.5s ease",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.06)")}
          onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(to top, rgba(7, 9, 14, 0.9) 0%, transparent 60%)",
          }}
        />

        {/* Category Pill */}
        <span
          className="badge"
          style={{
            position: "absolute",
            top: "12px",
            left: "12px",
            background: "rgba(13, 18, 31, 0.85)",
            backdropFilter: "blur(6px)",
            color: "var(--cyan-accent)",
            borderColor: "rgba(6, 182, 212, 0.3)",
          }}
        >
          {project.category}
        </span>

        {project.featured && (
          <span
            className="badge"
            style={{
              position: "absolute",
              top: "12px",
              right: "12px",
              background: "rgba(244, 63, 94, 0.2)",
              color: "#fda4af",
              borderColor: "rgba(244, 63, 94, 0.4)",
            }}
          >
            ★ Featured
          </span>
        )}
      </div>

      {/* Content */}
      <div style={{ padding: "20px", display: "flex", flexDirection: "column", flex: 1 }}>
        <h3
          style={{
            fontSize: "1.2rem",
            marginBottom: "8px",
            cursor: onViewDetails ? "pointer" : "default",
          }}
          onClick={() => onViewDetails && onViewDetails(project)}
        >
          {project.title}
        </h3>

        <p
          style={{
            fontSize: "0.88rem",
            color: "var(--text-secondary)",
            lineHeight: 1.6,
            marginBottom: "16px",
            flex: 1,
          }}
        >
          {project.desc}
        </p>

        {/* Tech Stack Chips */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "20px" }}>
          {project.tags.slice(0, 4).map((tag, i) => (
            <span key={i} className="tech-tag">
              #{tag}
            </span>
          ))}
          {project.tags.length > 4 && (
            <span className="tech-tag" style={{ opacity: 0.7 }}>
              +{project.tags.length - 4} more
            </span>
          )}
        </div>

        {/* Buttons / Actions */}
        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
          <button
            className="primary"
            onClick={() => onViewDetails && onViewDetails(project)}
            style={{ flex: 1, padding: "9px 12px", fontSize: "0.84rem" }}
          >
            <Eye size={15} />
            <span>Details</span>
          </button>

          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noreferrer"
              className="btn btn-secondary"
              style={{ padding: "9px 12px", fontSize: "0.84rem" }}
              title="Live URL"
            >
              <ExternalLink size={15} />
            </a>
          )}

          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="btn btn-secondary"
              style={{ padding: "9px 12px", fontSize: "0.84rem" }}
              title="View Code"
            >
              <GithubIcon size={15} />
            </a>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProjectCard;
