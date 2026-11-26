import React from "react";
import { MapPin, Mail } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "./SocialIcons";

const ProfileCard = ({ profile }) => {
  return (
    <div className="glass-panel glass-panel-hover" style={{ padding: "32px 28px", textAlign: "center" }}>
      {/* Availability Status */}
      <div style={{ display: "flex", justifyContent: "center", marginBottom: "20px" }}>
        <span className="badge badge-available">
          <span className="badge-available-pulse" />
          <span>Available for Projects</span>
        </span>
      </div>

      {/* Profile Image with Glowing Ambient Rim */}
      <div style={{ position: "relative", width: "140px", height: "140px", margin: "0 auto 20px" }}>
        <div
          style={{
            position: "absolute",
            inset: "-4px",
            borderRadius: "50%",
            background: "var(--grad-primary)",
            filter: "blur(8px)",
            opacity: 0.6,
          }}
        />
        <img
          src={profile.image}
          alt={profile.name}
          style={{
            position: "relative",
            width: "140px",
            height: "140px",
            borderRadius: "50%",
            objectFit: "cover",
            border: "3px solid rgba(255, 255, 255, 0.2)",
            boxShadow: "0 10px 25px rgba(0, 0, 0, 0.4)",
          }}
        />
      </div>

      {/* Name and Title */}
      <h1 style={{ fontSize: "1.9rem", marginBottom: "6px" }}>{profile.name}</h1>
      <h3
        style={{
          fontSize: "1.05rem",
          fontWeight: 600,
          color: "var(--cyan-accent)",
          marginBottom: "12px",
        }}
      >
        {profile.title}
      </h3>

      {/* Location */}
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "6px",
          color: "var(--text-muted)",
          fontSize: "0.86rem",
          marginBottom: "18px",
        }}
      >
        <MapPin size={15} color="var(--primary)" />
        <span>{profile.location || "Kerala, India"}</span>
      </div>

      {/* Description */}
      <p style={{ fontSize: "0.93rem", color: "var(--text-secondary)", lineHeight: 1.6, marginBottom: "24px" }}>
        {profile.description}
      </p>

      {/* Stats Counter Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: "10px",
          padding: "16px",
          borderRadius: "14px",
          background: "rgba(10, 15, 29, 0.5)",
          border: "1px solid var(--card-border)",
          marginBottom: "24px",
        }}
      >
        <div>
          <div style={{ fontSize: "1.3rem", fontWeight: 800, color: "var(--primary)" }}>
            {profile.experienceYears}+
          </div>
          <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Years Exp</div>
        </div>
        <div>
          <div style={{ fontSize: "1.3rem", fontWeight: 800, color: "var(--secondary)" }}>
            {profile.projectsCompleted}+
          </div>
          <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Projects</div>
        </div>
        <div>
          <div style={{ fontSize: "1.3rem", fontWeight: 800, color: "var(--emerald-accent)" }}>
            {profile.satisfiedClients}+
          </div>
          <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Clients</div>
        </div>
      </div>

      {/* Social Links */}
      <div style={{ display: "flex", justifyContent: "center", gap: "10px" }}>
        <a
          href={profile.github}
          target="_blank"
          rel="noreferrer"
          className="social-icon-btn"
          aria-label="GitHub Profile"
        >
          <GithubIcon size={18} />
        </a>
        <a
          href={profile.linkedin}
          target="_blank"
          rel="noreferrer"
          className="social-icon-btn"
          aria-label="LinkedIn Profile"
        >
          <LinkedinIcon size={18} />
        </a>
        <a
          href={`mailto:${profile.email}`}
          className="social-icon-btn"
          aria-label="Send Email"
        >
          <Mail size={18} />
        </a>
      </div>
    </div>
  );
};

export default ProfileCard;
