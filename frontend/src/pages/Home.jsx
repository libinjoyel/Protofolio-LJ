import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Edit3,
  Send,
  Layers,
  MapPin,
  Clock,
  Compass,
  Mail,
} from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ProjectCard from "../components/ProjectCard";
import ProjectModal from "../components/ProjectModal";
import { useToast } from "../components/Toast";
import { portfolioApi } from "../services/api";
import { useAdminAuth } from "../hooks/useAdminAuth";

const Home = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const isAdmin = useAdminAuth();

  const [profile, setProfile] = useState(() => portfolioApi.getCachedProfile());
  const [projects, setProjects] = useState(() => portfolioApi.getCachedProjects());
  const [skills, setSkills] = useState(() => portfolioApi.getCachedSkills());
  const [adminMessages, setAdminMessages] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);

  // Contact Form State
  const [contactForm, setContactForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [sendingMessage, setSendingMessage] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      const [profileRes, projectsRes, skillsRes] = await Promise.allSettled([
        portfolioApi.getProfile(),
        portfolioApi.getProjects(),
        portfolioApi.getSkills(),
      ]);

      if (profileRes.status === "fulfilled") setProfile(profileRes.value);
      else console.error("Error loading profile", profileRes.reason);

      if (projectsRes.status === "fulfilled") setProjects(projectsRes.value);
      else console.error("Error loading projects", projectsRes.reason);

      if (skillsRes.status === "fulfilled") setSkills(skillsRes.value);
      else console.error("Error loading skills", skillsRes.reason);
    };
    fetchData();
  }, []);

  useEffect(() => {
    if (!isAdmin) {
      setAdminMessages([]);
      return;
    }
    portfolioApi
      .getContactMessages()
      .then((msgs) => setAdminMessages(msgs))
      .catch((err) => console.error("Error loading contact messages", err));
  }, [isAdmin]);

  const handleScrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  useEffect(() => {
    if (window.location.hash) {
      const targetId = window.location.hash.replace("#", "");
      setTimeout(() => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: "smooth" });
        }
      }, 150);
    }
  }, []);

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    if (!contactForm.name || !contactForm.email || !contactForm.message) {
      showToast("Please fill in your name, email, and message.", "error");
      return;
    }

    try {
      setSendingMessage(true);
      const resMsg = await portfolioApi.sendContactMessage(contactForm);
      showToast(resMsg || "Your message was sent successfully!", "success");
      setContactForm({ name: "", email: "", subject: "", message: "" });
    } catch (err) {
      showToast(err.message || "Failed to send message. Please try again.", "error");
    } finally {
      setSendingMessage(false);
    }
  };

  const featuredProjects = projects.filter((p) => p.featured).slice(0, 3);
  const displayProjects = featuredProjects.length > 0 ? featuredProjects : projects.slice(0, 3);

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <Navbar onScrollToSection={handleScrollToSection} profile={profile} />

      {/* Main Container */}
      <main style={{ flex: 1 }}>
        {/* ==========================================================================
            HERO SECTION
            ========================================================================== */}
        <section
          id="hero"
          style={{
            padding: "36px 24px 56px",
            maxWidth: "1240px",
            margin: "0 auto",
          }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
              gap: "48px",
              alignItems: "center",
            }}
          >
            {/* Left Column: Intro */}
            <div>
              {/* Availability Badge */}
              <div style={{ marginBottom: "20px" }}>
                <span className="badge badge-available">
                  <span className="badge-available-pulse" />
                  <span>{profile?.availability || "Available for New Opportunities"}</span>
                </span>
              </div>

              {/* Main Headline */}
              <h1
                style={{
                  fontSize: "clamp(2.4rem, 5vw, 3.8rem)",
                  lineHeight: 1.15,
                  letterSpacing: "-1px",
                  marginBottom: "20px",
                }}
              >
                Hi, I'm <span className="gradient-text">{profile?.name || "Libin Joyel"}</span>
              </h1>

              <h2
                style={{
                  fontSize: "clamp(1.2rem, 3vw, 1.6rem)",
                  color: "var(--cyan-accent)",
                  fontWeight: 600,
                  marginBottom: "20px",
                }}
              >
                {profile?.title || "Full Stack Software Engineer & UI Craftsman"}
              </h2>

              <p
                style={{
                  fontSize: "1.08rem",
                  color: "var(--text-secondary)",
                  lineHeight: 1.7,
                  marginBottom: "32px",
                  maxWidth: "580px",
                }}
              >
                {profile?.description ||
                  "Passionate developer building modern web applications with sleek design, robust backends, and next-gen user experience."}
              </p>

              {/* Hero Call to Action Buttons */}
              <div style={{ display: "flex", flexWrap: "wrap", gap: "14px", marginBottom: "40px" }}>
                <button className="primary" onClick={() => navigate("/projects")}>
                  <span>Explore Projects</span>
                  <ArrowRight size={17} />
                </button>

                <button
                  className="secondary"
                  onClick={() => handleScrollToSection("contact")}
                >
                  <Send size={16} />
                  <span>Get In Touch</span>
                </button>

                {isAdmin && (
                  <button
                    className="ghost"
                    onClick={() => navigate("/edit")}
                    style={{ border: "1px solid var(--card-border)" }}
                  >
                    <Edit3 size={16} color="var(--secondary)" />
                    <span>Live Admin CMS</span>
                  </button>
                )}
              </div>

              {/* Quick Info Badges */}
              <div style={{ display: "flex", flexWrap: "wrap", gap: "20px", color: "var(--text-muted)", fontSize: "0.9rem" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <MapPin size={16} color="var(--primary)" />
                  <span>{profile?.location || "Kochi, Kerala, India"}</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <Clock size={16} color="var(--emerald-accent)" />
                  <span>{profile?.experienceYears ?? 3}+ Years Experience</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <Compass size={16} color="var(--cyan-accent)" />
                  <span>React 19 & Node.js</span>
                </div>
              </div>
            </div>

            {/* Right Column: 3D-styled Showcase Card */}
            <div style={{ display: "flex", justifyContent: "center" }}>
              <div
                className="glass-panel"
                style={{
                  padding: "36px 30px",
                  maxWidth: "420px",
                  width: "100%",
                  position: "relative",
                  boxShadow: "0 20px 50px rgba(0, 0, 0, 0.5), 0 0 40px rgba(99, 102, 241, 0.15)",
                }}
              >
                {/* Floating Tech Chips */}
                <div
                  style={{
                    position: "absolute",
                    top: "-14px",
                    right: "-14px",
                    background: "rgba(13, 18, 31, 0.9)",
                    backdropFilter: "blur(10px)",
                    border: "1px solid var(--primary)",
                    borderRadius: "12px",
                    padding: "8px 14px",
                    boxShadow: "0 8px 20px rgba(99, 102, 241, 0.3)",
                    fontSize: "0.85rem",
                    fontWeight: 700,
                    color: "white",
                  }}
                >
                  ⚡ Software Developer
                </div>

                {/* Avatar with Ring */}
                <div style={{ position: "relative", width: "170px", height: "170px", margin: "0 auto 24px" }}>
                  <div
                    style={{
                      position: "absolute",
                      inset: "-4px",
                      borderRadius: "50%",
                      background: "var(--grad-primary)",
                      filter: "blur(10px)",
                      opacity: 0.7,
                    }}
                  />
                  <img
                    src={profile?.image || "/profile.jpg"}
                    alt={profile?.name || "Libin Joyel"}
                    style={{
                      position: "relative",
                      width: "170px",
                      height: "170px",
                      borderRadius: "50%",
                      objectFit: "cover",
                      border: "3px solid rgba(255, 255, 255, 0.25)",
                    }}
                  />
                </div>

                <div style={{ textAlign: "center", marginBottom: "20px" }}>
                  <h3 style={{ fontSize: "1.4rem", marginBottom: "4px" }}>{profile?.name || "Libin Joyel"}</h3>
                  <p style={{ color: "var(--cyan-accent)", fontSize: "0.92rem", fontWeight: 600 }}>
                    {profile?.title || "Full Stack Developer"}
                  </p>
                </div>

                {/* Metric Strip */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(3, 1fr)",
                    gap: "8px",
                    textAlign: "center",
                    padding: "16px 10px",
                    borderRadius: "14px",
                    background: "rgba(7, 10, 18, 0.6)",
                    border: "1px solid var(--card-border)",
                  }}
                >
                  <div>
                    <div style={{ fontSize: "1.35rem", fontWeight: 800, color: "var(--primary)" }}>
                      {profile?.experienceYears ?? 3}+
                    </div>
                    <div style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>Years Exp</div>
                  </div>
                  <div>
                    <div style={{ fontSize: "1.35rem", fontWeight: 800, color: "var(--secondary)" }}>
                      {profile?.projectsCompleted ?? 24}+
                    </div>
                    <div style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>Projects</div>
                  </div>
                  <div>
                    <div style={{ fontSize: "1.35rem", fontWeight: 800, color: "var(--emerald-accent)" }}>
                      {profile?.satisfiedClients ?? 18}+
                    </div>
                    <div style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>Clients</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ==========================================================================
            FEATURED PROJECTS SECTION
            ========================================================================== */}
        <section id="projects" style={{ padding: "70px 24px", maxWidth: "1240px", margin: "0 auto" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-end",
              marginBottom: "36px",
              flexWrap: "wrap",
              gap: "16px",
            }}
          >
            <div>
              <div className="badge" style={{ background: "rgba(99, 102, 241, 0.15)", color: "#a5b4fc", marginBottom: "10px" }}>
                <span>Handcrafted Solutions</span>
              </div>
              <h2 style={{ fontSize: "clamp(1.8rem, 4vw, 2.4rem)" }}>Featured Projects</h2>
              <p style={{ color: "var(--text-secondary)", fontSize: "0.98rem", marginTop: "6px" }}>
                A glimpse of full-stack systems, architectural patterns, and user interfaces I've built.
              </p>
            </div>

            <button className="secondary" onClick={() => navigate("/projects")}>
              <span>View All {projects.length} Projects</span>
              <ArrowRight size={16} />
            </button>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
              gap: "28px",
            }}
          >
            {displayProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onViewDetails={(proj) => setSelectedProject(proj)}
              />
            ))}
          </div>
        </section>

        {/* ==========================================================================
            SKILLS & CAPABILITIES SECTION
            ========================================================================== */}
        <section id="skills" style={{ padding: "70px 24px", maxWidth: "1240px", margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: "48px" }}>
            <div className="badge" style={{ background: "rgba(6, 182, 212, 0.12)", color: "#67e8f9", marginBottom: "10px" }}>
              <span>Technical Expertise</span>
            </div>
            <h2 style={{ fontSize: "clamp(1.8rem, 4vw, 2.4rem)" }}>Skills & Core Stack</h2>
            <p style={{ color: "var(--text-secondary)", maxWidth: "560px", margin: "8px auto 0" }}>
              Continuously mastered technologies powering scalable, reliable web applications.
            </p>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
              gap: "28px",
            }}
          >
            {skills.map((category, idx) => (
              <div key={idx} className="glass-panel" style={{ padding: "28px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "22px" }}>
                  <div
                    style={{
                      width: "36px",
                      height: "36px",
                      borderRadius: "8px",
                      background: "rgba(99, 102, 241, 0.15)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "var(--primary)",
                    }}
                  >
                    <Layers size={18} />
                  </div>
                  <h3 style={{ fontSize: "1.2rem", margin: 0 }}>{category.category}</h3>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                  {category.skills.map((skill, sIdx) => (
                    <div key={sIdx}>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          fontSize: "0.88rem",
                          marginBottom: "6px",
                          fontWeight: 500,
                        }}
                      >
                        <span>{skill.name}</span>
                        <span style={{ color: "var(--cyan-accent)", fontFamily: "var(--font-mono)", fontSize: "0.82rem" }}>
                          {skill.level}%
                        </span>
                      </div>
                      <div
                        style={{
                          width: "100%",
                          height: "6px",
                          borderRadius: "4px",
                          background: "rgba(255, 255, 255, 0.08)",
                          overflow: "hidden",
                        }}
                      >
                        <div
                          style={{
                            width: `${skill.level}%`,
                            height: "100%",
                            borderRadius: "4px",
                            background: "var(--grad-primary)",
                            transition: "width 1s ease",
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ==========================================================================
            CONTACT SECTION (Public Form for Visitors / Messages Inbox for Admin)
            ========================================================================== */}
        <section id="contact" style={{ padding: "80px 24px", maxWidth: "900px", margin: "0 auto" }}>
          {isAdmin ? (
            <div className="glass-panel" style={{ padding: "36px" }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "12px",
                  marginBottom: "24px",
                }}
              >
                <div>
                  <div className="badge" style={{ background: "rgba(16, 185, 129, 0.12)", color: "#34d399", marginBottom: "8px" }}>
                    <Mail size={14} />
                    <span>Admin Inbox</span>
                  </div>
                  <h2 style={{ fontSize: "clamp(1.6rem, 3.5vw, 2.1rem)", margin: 0 }}>
                    Inbound Client Messages ({adminMessages.length})
                  </h2>
                </div>
                <button
                  type="button"
                  className="secondary"
                  onClick={() => navigate("/edit?tab=messages")}
                >
                  <Edit3 size={15} />
                  <span>Open Full CMS</span>
                </button>
              </div>

              {adminMessages.length === 0 ? (
                <div style={{ padding: "28px", textAlign: "center", color: "var(--text-muted)" }}>
                  No messages received yet.
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                  {adminMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className="glass-panel"
                      style={{ padding: "20px 22px", background: "rgba(7, 10, 18, 0.45)" }}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "flex-start",
                          marginBottom: "10px",
                          flexWrap: "wrap",
                          gap: "8px",
                        }}
                      >
                        <div>
                          <h3 style={{ fontSize: "1.1rem", marginBottom: "2px" }}>{msg.subject}</h3>
                          <div style={{ fontSize: "0.86rem", color: "var(--cyan-accent)" }}>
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

                      <p style={{ color: "var(--text-secondary)", fontSize: "0.92rem", lineHeight: 1.6, marginBottom: "12px" }}>
                        "{msg.message}"
                      </p>

                      <a
                        href={`mailto:${msg.email}?subject=Re: ${encodeURIComponent(msg.subject)}`}
                        className="btn btn-secondary"
                        style={{ padding: "6px 14px", fontSize: "0.82rem" }}
                      >
                        <Mail size={14} />
                        <span>Reply via Email</span>
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="glass-panel" style={{ padding: "44px 36px" }}>
              <div style={{ textAlign: "center", marginBottom: "36px" }}>
                <div className="badge" style={{ background: "rgba(16, 185, 129, 0.12)", color: "#34d399", marginBottom: "10px" }}>
                  <span>Get In Touch</span>
                </div>
                <h2 style={{ fontSize: "clamp(1.8rem, 4vw, 2.4rem)", marginBottom: "8px" }}>
                  Let's Build Something Extraordinary
                </h2>
                <p style={{ color: "var(--text-secondary)", fontSize: "0.95rem", maxWidth: "540px", margin: "0 auto" }}>
                  Have an ambitious idea, a project to collaborate on, or an engineering role to discuss? Drop a message below!
                </p>
              </div>

              <form onSubmit={handleContactSubmit}>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "18px", marginBottom: "18px" }}>
                  <div>
                    <label htmlFor="contact-name">Your Name</label>
                    <input
                      id="contact-name"
                      type="text"
                      placeholder="e.g. Elena Rostova"
                      value={contactForm.name}
                      onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-email">Email Address</label>
                    <input
                      id="contact-email"
                      type="email"
                      placeholder="e.g. elena@company.com"
                      value={contactForm.email}
                      onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div style={{ marginBottom: "18px" }}>
                  <label htmlFor="contact-subject">Subject</label>
                  <input
                    id="contact-subject"
                    type="text"
                    placeholder="e.g. Project Consultation / Job Opportunity"
                    value={contactForm.subject}
                    onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                  />
                </div>

                <div style={{ marginBottom: "26px" }}>
                  <label htmlFor="contact-message">Message</label>
                  <textarea
                    id="contact-message"
                    placeholder="Tell me about your project, timeline, or requirements..."
                    value={contactForm.message}
                    onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="primary"
                  disabled={sendingMessage}
                  style={{ width: "100%", padding: "14px", fontSize: "1rem" }}
                >
                  {sendingMessage ? (
                    <span>Sending message...</span>
                  ) : (
                    <>
                      <Send size={18} />
                      <span>Send Message to Libin</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          )}
        </section>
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

export default Home;
