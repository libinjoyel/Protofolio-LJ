import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Terminal, Edit3, LogOut, Menu, X } from "lucide-react";
import { GithubIcon } from "./SocialIcons";
import { portfolioApi } from "../services/api";
import { useAdminAuth } from "../hooks/useAdminAuth";

const Navbar = ({ onScrollToSection, profile }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrollSection, setScrollSection] = useState("home");
  const location = useLocation();
  const navigate = useNavigate();
  const isAdmin = useAdminAuth();

  const activeSection =
    location.pathname === "/"
      ? scrollSection
      : location.pathname === "/projects"
      ? "projects"
      : "";

  // Scrollspy & Active Link Tracking
  useEffect(() => {
    if (location.pathname !== "/") {
      return;
    }

    const navSections = [
      { id: "hero", name: "home" },
      { id: "projects", name: "projects" },
      { id: "skills", name: "skills" },
      { id: "contact", name: "contact" },
    ];

    const handleScroll = () => {
      // If near the bottom of page, highlight contact
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 60) {
        setScrollSection("contact");
        return;
      }

      const scrollPos = window.scrollY + 160;

      for (let i = navSections.length - 1; i >= 0; i--) {
        const item = navSections[i];
        if (!item) continue;
        const el = document.getElementById(item.id);
        if (el) {
          const top = el.offsetTop;
          if (scrollPos >= top) {
            setScrollSection(item.name);
            break;
          }
        }
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    // Check initial position
    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [location.pathname]);

  const handleNavClick = (sectionId, sectionKey) => {
    setMobileMenuOpen(false);
    setScrollSection(sectionKey);

    if (location.pathname === "/") {
      if (onScrollToSection) {
        onScrollToSection(sectionId);
      } else {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: "smooth" });
      }
    } else {
      navigate(`/#${sectionId}`);
    }
  };

  return (
    <nav className="navbar" id="main-navigation">
      <div className="navbar-container">
        {/* Brand */}
        <Link
          to="/"
          className="navbar-brand"
          onClick={() => {
            setScrollSection("home");
            if (location.pathname === "/") {
              window.scrollTo({ top: 0, behavior: "smooth" });
            }
          }}
        >
          <div className="navbar-logo-badge">
            <Terminal size={19} />
          </div>
          <span>LJ</span>
        </Link>

        {/* Desktop & Mobile Links */}
        <ul className={`navbar-links ${mobileMenuOpen ? "mobile-open" : ""}`}>
          <li>
            <button
              type="button"
              className={`navbar-link ${activeSection === "home" ? "active" : ""}`}
              onClick={() => handleNavClick("hero", "home")}
            >
              Home
            </button>
          </li>
          <li>
            <button
              type="button"
              className={`navbar-link ${activeSection === "projects" ? "active" : ""}`}
              onClick={() => handleNavClick("projects", "projects")}
            >
              Projects
            </button>
          </li>
          <li>
            <button
              type="button"
              className={`navbar-link ${activeSection === "skills" ? "active" : ""}`}
              onClick={() => handleNavClick("skills", "skills")}
            >
              Skills
            </button>
          </li>
          <li>
            <button
              type="button"
              className={`navbar-link ${activeSection === "contact" ? "active" : ""}`}
              onClick={() => handleNavClick("contact", "contact")}
            >
              Contact
            </button>
          </li>
        </ul>

        {/* Actions */}
        <div className="navbar-actions">
          <a
            href={profile?.github || "https://github.com"}
            target="_blank"
            rel="noreferrer"
            className="social-icon-btn"
            title="GitHub Profile"
            style={{ width: "36px", height: "36px" }}
          >
            <GithubIcon size={18} />
          </a>

          {isAdmin && (
            <>
              <Link to="/edit" className="btn btn-secondary" style={{ padding: "8px 14px", fontSize: "0.85rem" }}>
                <Edit3 size={15} />
                <span className="navbar-admin-label">Admin / Edit</span>
              </Link>
              <button
                type="button"
                className="ghost"
                onClick={() => {
                  portfolioApi.clearAdminToken();
                  navigate("/");
                }}
                title="Lock Admin Mode"
                style={{ padding: "8px 12px", fontSize: "0.85rem" }}
              >
                <LogOut size={15} />
                <span className="navbar-admin-label">Logout</span>
              </button>
            </>
          )}

          {/* Mobile menu trigger */}
          <button
            className="ghost"
            style={{ padding: "8px" }}
            id="mobile-nav-toggle"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle Navigation"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
