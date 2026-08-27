/* ===== Shared utilities: data loading, auth, navbar ===== */

const DATA_PATHS = {
  careers: "data/careers.json",
  roadmaps: "data/roadmaps.json",
  resources: "data/resources.json",
  projects: "data/projects.json",
};

async function loadJSON(key) {
  const res = await fetch(DATA_PATHS[key]);
  if (!res.ok) throw new Error(`Failed to load ${key}`);
  return res.json();
}

/* ---------- Auth (simulated with localStorage — no backend) ---------- */
const Auth = {
  getUsers() {
    return JSON.parse(localStorage.getItem("acr_users") || "[]");
  },
  saveUsers(users) {
    localStorage.setItem("acr_users", JSON.stringify(users));
  },
  register(name, email, password) {
    const users = this.getUsers();
    if (users.some((u) => u.email === email)) {
      return { ok: false, error: "An account with this email already exists." };
    }
    users.push({ name, email, password });
    this.saveUsers(users);
    this.login(email, password);
    return { ok: true };
  },
  login(email, password) {
    const users = this.getUsers();
    const user = users.find((u) => u.email === email && u.password === password);
    if (!user) return { ok: false, error: "Incorrect email or password." };
    localStorage.setItem("acr_session", JSON.stringify({ name: user.name, email: user.email }));
    return { ok: true };
  },
  currentUser() {
    const raw = localStorage.getItem("acr_session");
    return raw ? JSON.parse(raw) : null;
  },
  logout() {
    localStorage.removeItem("acr_session");
    window.location.href = "index.html";
  },
  requireLogin() {
    if (!this.currentUser()) window.location.href = "login.html";
  },
};

/* ---------- Progress tracking (per user, per career) ---------- */
const Progress = {
  key(email) {
    return `acr_progress_${email}`;
  },
  get(email) {
    return JSON.parse(localStorage.getItem(this.key(email)) || "{}");
  },
  set(email, data) {
    localStorage.setItem(this.key(email), JSON.stringify(data));
  },
  toggleSkill(email, careerId, skillName) {
    const data = this.get(email);
    if (!data[careerId]) data[careerId] = [];
    const idx = data[careerId].indexOf(skillName);
    if (idx >= 0) data[careerId].splice(idx, 1);
    else data[careerId].push(skillName);
    this.set(email, data);
    return data;
  },
  percentFor(email, careerId, totalSkills) {
    const data = this.get(email);
    const done = (data[careerId] || []).length;
    return totalSkills ? Math.round((done / totalSkills) * 100) : 0;
  },
};

/* ---------- Navbar: mobile toggle + active link + auth pill ---------- */
function initNavbar() {
  const toggle = document.querySelector(".nav-toggle");
  const links = document.querySelector(".nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", () => links.classList.toggle("open"));
  }

  const current = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-links a[data-page]").forEach((a) => {
    if (a.dataset.page === current) a.classList.add("active");
  });

  const actions = document.querySelector(".nav-actions");
  const user = Auth.currentUser();
  if (actions) {
    if (user) {
      const parts = user.name.trim().split(/\s+/).filter(Boolean);
      const initials = parts.map((s) => s[0]).slice(0, 2).join("").toUpperCase();
      const firstName = parts[0] || user.name;
      actions.innerHTML = `
        <a href="dashboard.html" class="pill-user">
          <span class="avatar">${initials}</span> ${firstName}
        </a>
        <button class="btn btn-secondary btn-sm" id="logoutBtn">Log Out</button>
      `;
      document.getElementById("logoutBtn").addEventListener("click", () => Auth.logout());
    } else {
      actions.innerHTML = `
        <a href="login.html" class="btn btn-secondary btn-sm">Log In</a>
        <a href="register.html" class="btn btn-primary btn-sm">Generate Roadmap</a>
      `;
    }
  }
}

/* ---------- FAQ accordion (used on index.html) ---------- */
function initFAQ() {
  document.querySelectorAll(".faq-item").forEach((item) => {
    item.querySelector(".faq-q").addEventListener("click", () => {
      const isOpen = item.classList.contains("open");
      document.querySelectorAll(".faq-item").forEach((i) => i.classList.remove("open"));
      if (!isOpen) item.classList.add("open");
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initNavbar();
  initFAQ();
});
