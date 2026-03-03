const SESSION_KEY = "dragon_session_v1";
const qs = (s, p = document) => p.querySelector(s);

function loadSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

// NAV
function wireNav() {
  qs("#openHome")?.addEventListener("click", () => (window.location.href = "index.html"));
  qs("#openExplore")?.addEventListener("click", () => (window.location.href = "explore.html"));
  qs("#openChat")?.addEventListener("click", () => (window.location.href = "chat.html"));
  qs("#openLikes")?.addEventListener("click", () => (window.location.href = "likes.html"));
}

const LESSONS = [
  { num: "01", tag: "NODE", title: "Node.js asoslari", desc: "npm, modules, fs, path, http." },
  { num: "02", tag: "API",  title: "REST API", desc: "routes, controllers, status codes." },
  { num: "03", tag: "EXP",  title: "Express.js", desc: "middleware, req/res, error handler." },
  { num: "04", tag: "DB",   title: "Database (SQL/NoSQL)", desc: "schema, CRUD, relations." },
  { num: "05", tag: "AUTH", title: "Auth / JWT", desc: "login, token, roles, security." },
  { num: "06", tag: "DEP",  title: "Deploy", desc: "server, env, pm2, domain." },
];

document.addEventListener("DOMContentLoaded", () => {
  const session = loadSession();

  // agar session bo'lmasa authga qaytar
  if (!session?.user) {
    window.location.href = "auth.html";
    return;
  }

  // avatar
  const userAvatar = qs("#userAvatar");
  if (userAvatar) userAvatar.textContent = String(session.user)[0].toUpperCase();

  // logout
  qs("#logoutBtn")?.addEventListener("click", () => {
    localStorage.removeItem(SESSION_KEY);
    window.location.href = "auth.html";
  });

  wireNav();

  // lessons
  const grid = qs("#lessonsGrid");
  if (!grid) return;

  grid.innerHTML = LESSONS.map(l => `
    <article class="card lessonCard">
      <div class="lessonTop">
        <div class="lessonNum">${l.num}</div>
        <div class="lessonTag">${l.tag}</div>
      </div>
      <div class="lessonTitle">${l.title}</div>
      <p class="lessonDesc">${l.desc}</p>
      <button class="lessonBtn">Ochish</button>
    </article>
  `).join("");

  // "Boshlash" bosilsa 1-darsga scroll
  qs("#startBtn")?.addEventListener("click", () => {
    grid.scrollIntoView({ behavior: "smooth", block: "start" });
  });
});