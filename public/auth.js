const USERS_KEY = "dragon_users_v1";
const SESSION_KEY = "dragon_session_v1";

const qs = (s, p=document) => p.querySelector(s);

function loadUsers(){
  try{ return JSON.parse(localStorage.getItem(USERS_KEY) || "[]"); }
  catch{ return []; }
}
function saveUsers(users){
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function setMsg(el, text, ok=false){
  el.textContent = text;
  el.className = "msg " + (ok ? "ok" : "err");
}

function goApp(){
  // sening asosiy fayling nomi index.html bo'lsa shuni qo'y:
  window.location.href = "index.html";
}

// Agar allaqachon login bo'lsa -> appga o'tkaz
const existing = localStorage.getItem(SESSION_KEY);
if (existing) goApp();

// tabs
const tabLogin = qs("#tabLogin");
const tabRegister = qs("#tabRegister");
const loginForm = qs("#loginForm");
const registerForm = qs("#registerForm");

tabLogin.addEventListener("click", () => {
  tabLogin.classList.add("tab--active");
  tabRegister.classList.remove("tab--active");
  loginForm.classList.remove("hidden");
  registerForm.classList.add("hidden");
});

tabRegister.addEventListener("click", () => {
  tabRegister.classList.add("tab--active");
  tabLogin.classList.remove("tab--active");
  registerForm.classList.remove("hidden");
  loginForm.classList.add("hidden");
});

// Login
qs("#loginForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const u = qs("#loginUser").value.trim().toLowerCase();
  const p = qs("#loginPass").value;

  const msg = qs("#loginMsg");
  const users = loadUsers();
  const found = users.find(x => x.user === u);

  if (!found) return setMsg(msg, "User topilmadi.");
  if (found.pass !== p) return setMsg(msg, "Password noto‘g‘ri.");

  localStorage.setItem(SESSION_KEY, JSON.stringify({ user: u, time: Date.now() }));
  setMsg(msg, "Login bo‘ldi ✅", true);
  setTimeout(goApp, 400);
});

// Register
qs("#registerForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const u = qs("#regUser").value.trim().toLowerCase();
  const p1 = qs("#regPass").value;
  const p2 = qs("#regPass2").value;

  const msg = qs("#regMsg");

  if (u.length < 3) return setMsg(msg, "Username kamida 3 harf bo‘lsin.");
  if (p1.length < 4) return setMsg(msg, "Password kamida 4 ta bo‘lsin.");
  if (p1 !== p2) return setMsg(msg, "Passwordlar mos emas.");

  const users = loadUsers();
  if (users.some(x => x.user === u)) return setMsg(msg, "Bu username band.");

  users.push({ user: u, pass: p1 });
  saveUsers(users);

  setMsg(msg, "Account yaratildi ✅ Endi login qiling.", true);

  // login tabga o'tkaz
  setTimeout(() => tabLogin.click(), 600);
});



document.addEventListener("DOMContentLoaded", () => {
  // agar oldin login bo‘lgan bo‘lsa -> indexga o‘t
  if (localStorage.getItem(SESSION_KEY)) {
    window.location.href = "index.html";
    return;
  }

  const form = document.querySelector("#authForm");
  const userInp = document.querySelector("#authUser");

  form?.addEventListener("submit", (e) => {
    e.preventDefault();

    const user = (userInp?.value || "").trim();
    if (!user) {
      alert("Username yoz!");
      return;
    }

    // session save
    localStorage.setItem(SESSION_KEY, JSON.stringify({ user }));

    // feed ga o‘t
    window.location.href = "index.html";
  });
});