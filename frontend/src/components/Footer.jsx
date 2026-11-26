import React from "react";
import { Link } from "react-router-dom";
import { Mail, Heart, ArrowUp } from "lucide-react";
import { GithubIcon, LinkedinIcon, TwitterIcon } from "./SocialIcons";
import { useAdminAuth } from "../hooks/useAdminAuth";

const Footer = ({ profile }) => {
  const isAdmin = useAdminAuth();
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="footer" id="site-footer">
      <div className="footer-container">
        <div className="footer-top">
          <div style={{ maxWidth: "420px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "12px" }}>
              <div className="navbar-logo-badge" style={{ width: "32px", height: "32px" }}>
                <span>LJ</span>
              </div>
              <h3 style={{ fontSize: "1.2rem", margin: 0 }}>{profile?.name || "Libin Joyel"}</h3>
            </div>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", lineHeight: 1.6 }}>
              {profile?.tagline ||
                "Full Stack Developer specializing in building high-performance web applications with exceptional user experiences."}
            </p>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "12px", alignItems: "flex-end" }}>
            <div className="footer-socials">
              <a
                href={profile?.github || "https://github.com"}
                target="_blank"
                rel="noreferrer"
                className="social-icon-btn"
                aria-label="GitHub"
              >
                <GithubIcon size={18} />
              </a>
              <a
                href={profile?.linkedin || "https://linkedin.com"}
                target="_blank"
                rel="noreferrer"
                className="social-icon-btn"
                aria-label="LinkedIn"
              >
                <LinkedinIcon size={18} />
              </a>
              <a
                href={profile?.twitter || "https://x.com"}
                target="_blank"
                rel="noreferrer"
                className="social-icon-btn"
                aria-label="Twitter"
              >
                <TwitterIcon size={18} />
              </a>
              <a
                href={`mailto:${profile?.email || "libinjoyel.dev@gmail.com"}`}
                className="social-icon-btn"
                aria-label="Email"
              >
                <Mail size={18} />
              </a>
            </div>

            <button
              onClick={scrollToTop}
              className="ghost"
              style={{ fontSize: "0.85rem", padding: "6px 12px", display: "inline-flex", gap: "6px" }}
            >
              <span>Back to top</span>
              <ArrowUp size={15} />
            </button>
          </div>
        </div>

        <div className="footer-bottom">
          <div>
            © {new Date().getFullYear()} {profile?.name || "Libin Joyel"}. Built with React 19, TypeScript & Node.js.
          </div>
          <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
            <Link to="/" style={{ color: "var(--text-muted)", textDecoration: "none" }}>
              Home
            </Link>
            <span>•</span>
            <Link to="/projects" style={{ color: "var(--text-muted)", textDecoration: "none" }}>
              Projects
            </Link>
            {isAdmin && (
              <>
                <span>•</span>
                <Link to="/edit" style={{ color: "var(--text-muted)", textDecoration: "none" }}>
                  Edit Profile
                </Link>
              </>
            )}
            <span>•</span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
              Crafted with <Heart size={14} color="#f43f5e" fill="#f43f5e" />
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
