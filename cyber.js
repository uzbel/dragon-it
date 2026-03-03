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

document.addEventListener("DOMContentLoaded", () => {
  // login check
  const session = loadSession();
  if (!session?.user) window.location.href = "auth.html";

  // header user info
  const u = String(session.user || "U");
  qs("#userAvatar").textContent = u[0].toUpperCase();
  const info = qs("#userInfo");
  if (info) info.textContent = `${u} • dev • cyber • gamer`;

  // NAV
  qs("#openHome")?.addEventListener("click", () => (window.location.href = "index.html"));
  qs("#openExplore")?.addEventListener("click", () => (window.location.href = "explore.html"));
  qs("#openChat")?.addEventListener("click", () => (window.location.href = "chat.html"));
  qs("#openLikes")?.addEventListener("click", () => (window.location.href = "likes.html"));

  qs("#logoutBtn")?.addEventListener("click", () => {
    localStorage.removeItem(SESSION_KEY);
    window.location.href = "auth.html";
  });

  // start
  qs("#startBtn")?.addEventListener("click", () => {
    const first = qs(".lessonCard");
    const url = first?.dataset?.open;
    if (url) window.location.href = url;
  });

  // cards open
  document.addEventListener("click", (e) => {
    const card = e.target.closest(".lessonCard");
    if (!card) return;
    const url = card.dataset.open;
    if (url) window.location.href = url;
  });
});