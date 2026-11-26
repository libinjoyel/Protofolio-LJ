import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Lock, KeyRound, ArrowLeft, LogOut, Edit3 } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useToast } from "../components/Toast";
import { portfolioApi } from "../services/api";
import { useAdminAuth } from "../hooks/useAdminAuth";

const AdminLogin = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const isAdmin = useAdminAuth();

  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!password) {
      showToast("Please enter the admin password.", "error");
      return;
    }

    try {
      setSubmitting(true);
      await portfolioApi.loginAdmin(password);
      showToast("Admin mode unlocked!", "success");
      setPassword("");
      navigate("/", { replace: true });
    } catch (err) {
      showToast(err.message || "Invalid password", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = () => {
    portfolioApi.clearAdminToken();
    showToast("Logged out of admin mode.", "info");
    navigate("/", { replace: true });
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <Navbar />

      <main
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "48px 24px",
        }}
      >
        <div className="glass-panel" style={{ width: "100%", maxWidth: "420px", padding: "36px 32px" }}>
          <button
            type="button"
            className="ghost"
            onClick={() => navigate("/")}
            style={{ marginBottom: "18px", padding: "6px 10px", fontSize: "0.85rem" }}
          >
            <ArrowLeft size={16} />
            <span>Back to Portfolio</span>
          </button>

          <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "14px" }}>
            <div className="navbar-logo-badge" style={{ width: "42px", height: "42px" }}>
              <Lock size={20} />
            </div>
            <div>
              <h1 style={{ fontSize: "1.5rem", margin: 0 }}>Admin Access</h1>
              <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", margin: 0 }}>
                {isAdmin ? "Your session is active" : "Enter password or PIN to unlock editing"}
              </p>
            </div>
          </div>

          {isAdmin ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginTop: "24px" }}>
              <button type="button" className="primary" onClick={() => navigate("/edit")}>
                <Edit3 size={16} />
                <span>Open Admin CMS</span>
              </button>
              <button type="button" className="secondary" onClick={() => navigate("/")}>
                <span>Go to Dashboard</span>
              </button>
              <button type="button" className="danger" onClick={handleLogout}>
                <LogOut size={16} />
                <span>Lock / Logout</span>
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ marginTop: "22px" }}>
              <div style={{ marginBottom: "20px" }}>
                <label htmlFor="admin-password">Admin Password / PIN</label>
                <input
                  id="admin-password"
                  type="password"
                  placeholder="Enter admin password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoFocus
                  required
                />
              </div>

              <button
                type="submit"
                className="primary"
                disabled={submitting}
                style={{ width: "100%" }}
              >
                <KeyRound size={17} />
                <span>{submitting ? "Verifying..." : "Unlock Admin Mode"}</span>
              </button>
            </form>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default AdminLogin;
