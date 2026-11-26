const rawApiUrl = (import.meta.env.VITE_API_URL || "").trim().replace(/\/+$/, "");
export const API_BASE = rawApiUrl
  ? rawApiUrl.endsWith("/api")
    ? rawApiUrl
    : `${rawApiUrl}/api`
  : "/api";
const isLocalApi =
  !rawApiUrl || rawApiUrl.includes("localhost") || rawApiUrl.includes("127.0.0.1");
const ADMIN_TOKEN_KEY = "admin_token";
export const ADMIN_AUTH_EVENT = "admin-auth-change";

const CACHE_KEYS = {
  profile: "portfolio_cache_profile_v1",
  projects: "portfolio_cache_projects_v1",
  skills: "portfolio_cache_skills_v1",
  experience: "portfolio_cache_experience_v1",
};

function readCache(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeCache(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

function notifyAuthChange() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(ADMIN_AUTH_EVENT));
  }
}

async function parseJson(res) {
  return res.json().catch(() => ({}));
}

function getErrorMessage(res, data, fallback) {
  if (res.status === 401) {
    portfolioApi.clearAdminToken();
  }
  if (data && data.error) return data.error;
  if (res.status >= 500) {
    return isLocalApi
      ? "Cannot reach backend server (port 5000). Start it with: npm run dev:backend"
      : "Server error. Please try again shortly.";
  }
  return fallback;
}

function authHeaders(extra = {}) {
  const token = portfolioApi.getAdminToken();
  if (!token) return extra;
  return {
    ...extra,
    Authorization: `Bearer ${token}`,
  };
}

export const portfolioApi = {
  getAdminToken() {
    try {
      return localStorage.getItem(ADMIN_TOKEN_KEY) || "";
    } catch {
      return "";
    }
  },

  isAdminAuthenticated() {
    return Boolean(this.getAdminToken());
  },

  setAdminToken(token) {
    try {
      localStorage.setItem(ADMIN_TOKEN_KEY, token);
      notifyAuthChange();
    } catch {
      // Ignore storage errors
    }
  },

  clearAdminToken() {
    try {
      localStorage.removeItem(ADMIN_TOKEN_KEY);
      notifyAuthChange();
    } catch {
      // Ignore storage errors
    }
  },

  async loginAdmin(password) {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    const data = await parseJson(res);
    if (!res.ok) {
      throw new Error(data.error || "Invalid password");
    }
    if (data.token) {
      this.setAdminToken(data.token);
    }
    return data;
  },

  async verifyAdminSession() {
    const token = this.getAdminToken();
    if (!token) return false;
    try {
      const res = await fetch(`${API_BASE}/auth/verify`, {
        cache: "no-store",
        headers: authHeaders(),
      });
      if (!res.ok) {
        this.clearAdminToken();
        return false;
      }
      return true;
    } catch {
      return false;
    }
  },

  getCachedProfile() {
    return readCache(CACHE_KEYS.profile, null);
  },

  getCachedProjects() {
    return readCache(CACHE_KEYS.projects, []);
  },

  getCachedSkills() {
    return readCache(CACHE_KEYS.skills, []);
  },

  getCachedExperience() {
    return readCache(CACHE_KEYS.experience, []);
  },

  // Profile
  async getProfile() {
    const res = await fetch(`${API_BASE}/profile`, { cache: "no-store" });
    const data = await parseJson(res);
    if (!res.ok) {
      throw new Error(getErrorMessage(res, data, "Failed to fetch profile"));
    }
    writeCache(CACHE_KEYS.profile, data);
    return data;
  },

  async updateProfile(profile) {
    const res = await fetch(`${API_BASE}/profile`, {
      method: "PUT",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify(profile),
    });
    const data = await parseJson(res);
    if (!res.ok) {
      throw new Error(getErrorMessage(res, data, "Failed to update profile"));
    }
    writeCache(CACHE_KEYS.profile, data.profile);
    return data.profile;
  },

  // Projects
  async getProjects() {
    const res = await fetch(`${API_BASE}/projects`, { cache: "no-store" });
    const data = await parseJson(res);
    if (!res.ok) {
      throw new Error(getErrorMessage(res, data, "Failed to fetch projects"));
    }
    const list = Array.isArray(data) ? data : [];
    writeCache(CACHE_KEYS.projects, list);
    return list;
  },

  async createProject(project) {
    const res = await fetch(`${API_BASE}/projects`, {
      method: "POST",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify(project),
    });
    const data = await parseJson(res);
    if (!res.ok) {
      throw new Error(getErrorMessage(res, data, "Project creation failed"));
    }
    const cached = readCache(CACHE_KEYS.projects, []);
    writeCache(CACHE_KEYS.projects, [data.project, ...cached]);
    return data.project;
  },

  async updateProject(id, updates) {
    const res = await fetch(`${API_BASE}/projects/${id}`, {
      method: "PUT",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify(updates),
    });
    const data = await parseJson(res);
    if (!res.ok) {
      throw new Error(getErrorMessage(res, data, "Project update failed"));
    }
    const cached = readCache(CACHE_KEYS.projects, []);
    writeCache(
      CACHE_KEYS.projects,
      cached.map((p) => (p.id === id ? data.project : p))
    );
    return data.project;
  },

  async deleteProject(id) {
    const res = await fetch(`${API_BASE}/projects/${id}`, {
      method: "DELETE",
      headers: authHeaders(),
    });
    const data = await parseJson(res);
    if (!res.ok) {
      throw new Error(getErrorMessage(res, data, "Project deletion failed"));
    }
    const cached = readCache(CACHE_KEYS.projects, []);
    writeCache(
      CACHE_KEYS.projects,
      cached.filter((p) => p.id !== id)
    );
    return true;
  },

  // Skills
  async getSkills() {
    const res = await fetch(`${API_BASE}/info/skills`, { cache: "no-store" });
    const data = await parseJson(res);
    if (!res.ok) {
      throw new Error(getErrorMessage(res, data, "Failed to fetch skills"));
    }
    const list = Array.isArray(data) ? data : [];
    writeCache(CACHE_KEYS.skills, list);
    return list;
  },

  async addSkill(skill) {
    const res = await fetch(`${API_BASE}/info/skills`, {
      method: "POST",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify(skill),
    });
    const data = await parseJson(res);
    if (!res.ok) {
      throw new Error(getErrorMessage(res, data, "Failed to save skill"));
    }
    const list = Array.isArray(data.skills) ? data.skills : [];
    writeCache(CACHE_KEYS.skills, list);
    return list;
  },

  async deleteSkill(category, name) {
    const res = await fetch(`${API_BASE}/info/skills`, {
      method: "DELETE",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ category, name }),
    });
    const data = await parseJson(res);
    if (!res.ok) {
      throw new Error(getErrorMessage(res, data, "Failed to delete skill"));
    }
    const list = Array.isArray(data.skills) ? data.skills : [];
    writeCache(CACHE_KEYS.skills, list);
    return list;
  },

  // Experience
  async getExperience() {
    const res = await fetch(`${API_BASE}/info/experience`, { cache: "no-store" });
    const data = await parseJson(res);
    if (!res.ok) {
      throw new Error(getErrorMessage(res, data, "Failed to fetch experience"));
    }
    const list = Array.isArray(data) ? data : [];
    writeCache(CACHE_KEYS.experience, list);
    return list;
  },

  async createExperience(item) {
    const res = await fetch(`${API_BASE}/info/experience`, {
      method: "POST",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify(item),
    });
    const data = await parseJson(res);
    if (!res.ok) {
      throw new Error(getErrorMessage(res, data, "Failed to add experience"));
    }
    const cached = readCache(CACHE_KEYS.experience, []);
    writeCache(CACHE_KEYS.experience, [data.experience, ...cached]);
    return data.experience;
  },

  async deleteExperience(id) {
    const res = await fetch(`${API_BASE}/info/experience/${id}`, {
      method: "DELETE",
      headers: authHeaders(),
    });
    const data = await parseJson(res);
    if (!res.ok) {
      throw new Error(getErrorMessage(res, data, "Failed to delete experience"));
    }
    const cached = readCache(CACHE_KEYS.experience, []);
    writeCache(
      CACHE_KEYS.experience,
      cached.filter((e) => e.id !== id)
    );
    return true;
  },

  // Contact
  async sendContactMessage(msg) {
    const res = await fetch(`${API_BASE}/contact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(msg),
    });
    const data = await parseJson(res);
    if (!res.ok) {
      throw new Error(getErrorMessage(res, data, "Failed to submit message"));
    }
    return data.message || "Message sent successfully!";
  },

  async getContactMessages() {
    const res = await fetch(`${API_BASE}/contact/messages`, {
      cache: "no-store",
      headers: authHeaders(),
    });
    const data = await parseJson(res);
    if (!res.ok) {
      throw new Error(getErrorMessage(res, data, "Failed to fetch contact messages"));
    }
    return Array.isArray(data) ? data : [];
  },

  // Stats
  async getStats() {
    const res = await fetch(`${API_BASE}/info/stats`, { cache: "no-store" });
    const data = await parseJson(res);
    if (!res.ok) {
      throw new Error(getErrorMessage(res, data, "Failed to fetch stats"));
    }
    return data;
  },
};
