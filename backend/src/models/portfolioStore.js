import { query } from "../db/pool.js";

const CACHE_TTL_MS = 30_000;
const readCache = new Map();

async function getCached(key, loader) {
  const entry = readCache.get(key);
  if (entry && Date.now() - entry.ts < CACHE_TTL_MS) {
    return entry.value;
  }
  const value = await loader();
  readCache.set(key, { value, ts: Date.now() });
  return value;
}

function setCached(key, value) {
  readCache.set(key, { value, ts: Date.now() });
}

function invalidateCache(key) {
  readCache.delete(key);
}

const emptyProfile = {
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
};

function mapProfileRow(row) {
  return {
    name: row.name,
    title: row.title,
    tagline: row.tagline,
    description: row.description,
    image: row.image,
    location: row.location,
    email: row.email,
    phone: row.phone,
    github: row.github,
    linkedin: row.linkedin,
    twitter: row.twitter,
    resumeUrl: row.resume_url,
    availability: row.availability,
    experienceYears: Number(row.experience_years),
    projectsCompleted: Number(row.projects_completed),
    satisfiedClients: Number(row.satisfied_clients),
  };
}

function mapProjectRow(row) {
  return {
    id: row.id,
    title: row.title,
    desc: row.description,
    longDesc: row.long_desc,
    category: row.category,
    tags: Array.isArray(row.tags) ? row.tags : [],
    image: row.image,
    githubUrl: row.github_url,
    liveUrl: row.live_url,
    featured: Boolean(row.featured),
    highlights: Array.isArray(row.highlights) ? row.highlights : [],
  };
}

function mapContactRow(row) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    subject: row.subject,
    message: row.message,
    createdAt:
      row.created_at instanceof Date
        ? row.created_at.toISOString()
        : new Date(row.created_at).toISOString(),
  };
}

export async function getProfile() {
  return getCached("profile", async () => {
    const result = await query(
      `SELECT name, title, tagline, description, image, location, email, phone,
              github, linkedin, twitter, resume_url, availability,
              experience_years, projects_completed, satisfied_clients
       FROM profile
       WHERE id = 1`
    );
    const row = result.rows[0];
    return row ? mapProfileRow(row) : { ...emptyProfile };
  });
}

export async function updateProfile(updated) {
  const current = await getProfile();
  const merged = { ...current, ...updated };

  const result = await query(
    `INSERT INTO profile (
      id, name, title, tagline, description, image, location, email, phone,
      github, linkedin, twitter, resume_url, availability,
      experience_years, projects_completed, satisfied_clients, updated_at
    ) VALUES (
      1, $1, $2, $3, $4, $5, $6, $7, $8,
      $9, $10, $11, $12, $13,
      $14, $15, $16, NOW()
    )
    ON CONFLICT (id) DO UPDATE SET
      name = EXCLUDED.name,
      title = EXCLUDED.title,
      tagline = EXCLUDED.tagline,
      description = EXCLUDED.description,
      image = EXCLUDED.image,
      location = EXCLUDED.location,
      email = EXCLUDED.email,
      phone = EXCLUDED.phone,
      github = EXCLUDED.github,
      linkedin = EXCLUDED.linkedin,
      twitter = EXCLUDED.twitter,
      resume_url = EXCLUDED.resume_url,
      availability = EXCLUDED.availability,
      experience_years = EXCLUDED.experience_years,
      projects_completed = EXCLUDED.projects_completed,
      satisfied_clients = EXCLUDED.satisfied_clients,
      updated_at = NOW()
    RETURNING name, title, tagline, description, image, location, email, phone,
              github, linkedin, twitter, resume_url, availability,
              experience_years, projects_completed, satisfied_clients`,
    [
      String(merged.name ?? ""),
      String(merged.title ?? ""),
      String(merged.tagline ?? ""),
      String(merged.description ?? ""),
      String(merged.image ?? "/profile.jpg"),
      String(merged.location ?? ""),
      String(merged.email ?? ""),
      String(merged.phone ?? ""),
      String(merged.github ?? ""),
      String(merged.linkedin ?? ""),
      String(merged.twitter ?? ""),
      String(merged.resumeUrl ?? "#"),
      String(merged.availability ?? ""),
      Number(merged.experienceYears) || 0,
      Number(merged.projectsCompleted) || 0,
      Number(merged.satisfiedClients) || 0,
    ]
  );

  const row = result.rows[0];
  if (!row) {
    throw new Error("Failed to update profile");
  }
  const saved = mapProfileRow(row);
  setCached("profile", saved);
  return saved;
}

export async function getProjects() {
  return getCached("projects", async () => {
    const result = await query(
      `SELECT id, title, description, long_desc, category, tags, image,
              github_url, live_url, featured, highlights
       FROM projects
       ORDER BY created_at DESC`
    );
    return result.rows.map(mapProjectRow);
  });
}

export async function getProjectById(id) {
  const result = await query(
    `SELECT id, title, description, long_desc, category, tags, image,
            github_url, live_url, featured, highlights
     FROM projects
     WHERE id = $1`,
    [id]
  );
  const row = result.rows[0];
  return row ? mapProjectRow(row) : undefined;
}

export async function createProject(newProject) {
  const id = `proj-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const result = await query(
    `INSERT INTO projects (
      id, title, description, long_desc, category, tags, image,
      github_url, live_url, featured, highlights
    ) VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7, $8, $9, $10, $11::jsonb)
    RETURNING id, title, description, long_desc, category, tags, image,
              github_url, live_url, featured, highlights`,
    [
      id,
      newProject.title,
      newProject.desc,
      newProject.longDesc || newProject.desc,
      newProject.category,
      JSON.stringify(newProject.tags),
      newProject.image,
      newProject.githubUrl,
      newProject.liveUrl,
      Boolean(newProject.featured),
      JSON.stringify(newProject.highlights || []),
    ]
  );
  const row = result.rows[0];
  if (!row) {
    throw new Error("Failed to insert project");
  }
  invalidateCache("projects");
  return mapProjectRow(row);
}

export async function updateProject(id, updated) {
  const current = await getProjectById(id);
  if (!current) return null;

  const merged = { ...current, ...updated, id };
  const result = await query(
    `UPDATE projects
     SET title = $1,
         description = $2,
         long_desc = $3,
         category = $4,
         tags = $5::jsonb,
         image = $6,
         github_url = $7,
         live_url = $8,
         featured = $9,
         highlights = $10::jsonb
     WHERE id = $11
     RETURNING id, title, description, long_desc, category, tags, image,
               github_url, live_url, featured, highlights`,
    [
      merged.title,
      merged.desc,
      merged.longDesc || merged.desc,
      merged.category,
      JSON.stringify(merged.tags),
      merged.image,
      merged.githubUrl,
      merged.liveUrl,
      Boolean(merged.featured),
      JSON.stringify(merged.highlights || []),
      id,
    ]
  );

  const row = result.rows[0];
  invalidateCache("projects");
  return row ? mapProjectRow(row) : null;
}

export async function deleteProject(id) {
  const result = await query("DELETE FROM projects WHERE id = $1", [id]);
  invalidateCache("projects");
  return (result.rowCount ?? 0) > 0;
}

export async function getSkills() {
  return getCached("skills", async () => {
    const result = await query(
      `SELECT id, category, skills
       FROM skill_categories
       ORDER BY sort_order ASC, id ASC`
    );
    return result.rows.map((row) => ({
      id: row.id,
      category: row.category,
      skills: Array.isArray(row.skills) ? row.skills : [],
    }));
  });
}

export async function addSkill({ category, name, level }) {
  const cleanCategory = String(category || "").trim();
  const cleanName = String(name || "").trim();
  const cleanLevel = Math.max(0, Math.min(100, Number(level) || 0));

  const existing = await query(
    `SELECT id, skills FROM skill_categories WHERE LOWER(category) = LOWER($1)`,
    [cleanCategory]
  );

  if (existing.rows[0]) {
    const row = existing.rows[0];
    const currentSkills = Array.isArray(row.skills) ? row.skills : [];
    const idx = currentSkills.findIndex(
      (s) => s.name.toLowerCase() === cleanName.toLowerCase()
    );
    if (idx !== -1) {
      currentSkills[idx] = { name: cleanName, level: cleanLevel };
    } else {
      currentSkills.push({ name: cleanName, level: cleanLevel });
    }
    await query(`UPDATE skill_categories SET skills = $1::jsonb WHERE id = $2`, [
      JSON.stringify(currentSkills),
      row.id,
    ]);
  } else {
    const orderRes = await query(
      `SELECT COALESCE(MAX(sort_order), -1) + 1 AS next_order FROM skill_categories`
    );
    const nextOrder = Number(orderRes.rows[0]?.next_order ?? 0);
    await query(
      `INSERT INTO skill_categories (category, skills, sort_order)
       VALUES ($1, $2::jsonb, $3)`,
      [cleanCategory, JSON.stringify([{ name: cleanName, level: cleanLevel }]), nextOrder]
    );
  }

  invalidateCache("skills");
  return getSkills();
}

export async function deleteSkill({ category, name }) {
  const existing = await query(
    `SELECT id, skills FROM skill_categories WHERE LOWER(category) = LOWER($1)`,
    [String(category || "").trim()]
  );
  const row = existing.rows[0];
  if (!row) return getSkills();

  const currentSkills = Array.isArray(row.skills) ? row.skills : [];
  const filtered = currentSkills.filter(
    (s) => s.name.toLowerCase() !== String(name || "").trim().toLowerCase()
  );

  if (filtered.length === 0) {
    await query(`DELETE FROM skill_categories WHERE id = $1`, [row.id]);
  } else {
    await query(`UPDATE skill_categories SET skills = $1::jsonb WHERE id = $2`, [
      JSON.stringify(filtered),
      row.id,
    ]);
  }

  invalidateCache("skills");
  return getSkills();
}

export async function getExperience() {
  return getCached("experience", async () => {
    const result = await query(
      `SELECT id, role, company, period, location, description, skills
       FROM experiences
       ORDER BY sort_order ASC, id DESC`
    );
    return result.rows.map((row) => ({
      id: row.id,
      role: row.role,
      company: row.company,
      period: row.period,
      location: row.location,
      description: row.description,
      skills: Array.isArray(row.skills) ? row.skills : [],
    }));
  });
}

export async function createExperience(item) {
  const id = `exp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const orderRes = await query(
    `SELECT COALESCE(MIN(sort_order), 1) - 1 AS next_order FROM experiences`
  );
  const nextOrder = Number(orderRes.rows[0]?.next_order ?? 0);

  const result = await query(
    `INSERT INTO experiences (id, role, company, period, location, description, skills, sort_order)
     VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8)
     RETURNING id, role, company, period, location, description, skills`,
    [
      id,
      String(item.role ?? "").trim(),
      String(item.company ?? "").trim(),
      String(item.period ?? "").trim(),
      String(item.location ?? "").trim(),
      String(item.description ?? "").trim(),
      JSON.stringify(Array.isArray(item.skills) ? item.skills : []),
      nextOrder,
    ]
  );

  invalidateCache("experience");
  return result.rows[0];
}

export async function deleteExperience(id) {
  const result = await query("DELETE FROM experiences WHERE id = $1", [id]);
  invalidateCache("experience");
  return (result.rowCount ?? 0) > 0;
}

export async function getContactMessages() {
  const result = await query(
    `SELECT id, name, email, subject, message, created_at
     FROM contact_messages
     ORDER BY created_at DESC`
  );
  return result.rows.map(mapContactRow);
}

export async function addContactMessage(msg) {
  const id = `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const result = await query(
    `INSERT INTO contact_messages (id, name, email, subject, message)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, name, email, subject, message, created_at`,
    [id, msg.name, msg.email, msg.subject, msg.message]
  );
  const row = result.rows[0];
  if (!row) {
    throw new Error("Failed to save contact message");
  }
  return mapContactRow(row);
}

export async function getStats() {
  const [profile, projectsCountRes, skillsCategories, inquiriesCountRes] = await Promise.all([
    getProfile(),
    query("SELECT COUNT(*) AS count FROM projects"),
    getSkills(),
    query("SELECT COUNT(*) AS count FROM contact_messages"),
  ]);

  const projectsCompleted = Number(projectsCountRes.rows[0]?.count ?? 0);
  const activeInquiries = Number(inquiriesCountRes.rows[0]?.count ?? 0);
  const skillsCount = skillsCategories.reduce((acc, cat) => acc + cat.skills.length, 0);

  return {
    experienceYears: profile.experienceYears,
    projectsCompleted,
    satisfiedClients: profile.satisfiedClients,
    skillsCount,
    activeInquiries,
  };
}
