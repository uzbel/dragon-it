// ===== DRAGON IT • Profile (localStorage demo) =====
const SESSION_KEY = "dragon_session_v1";
const STORAGE = "dragon_posts_v2";

// follow system (demo)
const FOLLOW_KEY = "dragon_following_v1"; // array of usernames
const FOLLOWERS_KEY = "dragon_followers_v1"; // object map {username: number}

const qs = (s, p = document) => p.querySelector(s);

function loadSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function loadPosts() {
  try { return JSON.parse(localStorage.getItem(STORAGE) || "[]"); }
  catch { return []; }
}

function saveFollowing(arr) {
  localStorage.setItem(FOLLOW_KEY, JSON.stringify(arr));
}

function loadFollowing() {
  try { return JSON.parse(localStorage.getItem(FOLLOW_KEY) || "[]"); }
  catch { return []; }
}

function loadFollowersMap() {
  try { return JSON.parse(localStorage.getItem(FOLLOWERS_KEY) || "{}"); }
  catch { return {}; }
}

function saveFollowersMap(map) {
  localStorage.setItem(FOLLOWERS_KEY, JSON.stringify(map));
}

function normalize(s){ return String(s || "").toLowerCase().trim(); }

function getParam(name) {
  const url = new URL(window.location.href);
  return url.searchParams.get(name) || "";
}

function postHTML(p){
  const media = (p.file && p.fileType)
    ? (p.fileType.startsWith("video")
      ? `<video class="postMediaEl" controls preload="metadata" src="${p.file}"></video>`
      : `<img class="postMediaEl" src="${p.file}" alt="post">`
    )
    : `<div class="mediaPlaceholder">No media</div>`;

  const comments = (p.comments || []).slice(-3).map(c => `
    <div class="commentRow"><span class="u">@${c.user}</span> ${c.text}</div>
  `).join("");

  return `
    <article class="card post" data-id="${p.id}">
      <div class="post__head">
        <div class="post__user">
          <div class="avatarSm">${(p.user || "U")[0].toUpperCase()}</div>
          <div>
            <div class="post__name">${p.user}</div>
            <div class="post__sub">${p.place}</div>
          </div>
        </div>
        <button class="iconBtn" title="More">⋯</button>
      </div>

      <div class="post__media">${media}</div>

      <div class="post__actions">
        <div class="post__left">
          <button class="iconBtn" title="Like">${p.liked ? "💖" : "♥"}</button>
          <button class="iconBtn" title="Comment">💬</button>
          <button class="iconBtn" title="Share">↗</button>
        </div>
        <button class="iconBtn" title="Save">🔖</button>
      </div>

      <div class="post__body">
        <div class="likes"><span>${p.likes || 0}</span> likes</div>
        <div class="caption"><span class="u">@${p.user}</span> ${p.text || ""}</div>
        <div class="time">${p.time || ""}</div>
        <div class="comments">${comments}</div>
      </div>
    </article>
  `;
}

document.addEventListener("DOMContentLoaded", () => {
  const session = loadSession();

  // header session UI
  const userAvatar = qs("#userAvatar");
  if (session?.user && userAvatar) userAvatar.textContent = String(session.user)[0].toUpperCase();

  // logout
  qs("#logoutBtn")?.addEventListener("click", () => {
    localStorage.removeItem(SESSION_KEY);
    window.location.href = "auth.html";
  });

  // target profile user
  const targetUser = getParam("u").trim() || "dragon_it";

  // profile UI fill
  qs("#profileName").textContent = "@" + targetUser;
  qs("#profileAvatar").textContent = targetUser[0].toUpperCase();

  // bio (demo mapping)
  const bio =
    targetUser.toLowerCase().includes("cyber") ? "Cybersecurity • bug hunter • blue team"
    : targetUser.toLowerCase().includes("gamer") ? "Gamer • FPS • esports • streamer"
    : targetUser.toLowerCase().includes("dev") ? "Developer • frontend • javascript"
    : "DRAGON IT community member • dev • cyber • gamer";
  qs("#profileBio").textContent = bio;

  // follow state (demo)
  const me = session?.user || "";
  const followBtn = qs("#followBtn");

  // if viewing own profile
  if (me && me === targetUser) {
    followBtn.textContent = "Edit";
    followBtn.disabled = true;
    followBtn.classList.add("profileBtn--disabled");
  }

  let following = loadFollowing(); // array
  let followersMap = loadFollowersMap(); // object
  if (!followersMap[targetUser]) followersMap[targetUser] = 0;

  function updateFollowUI(){
    if (!followBtn || (me && me === targetUser)) return;
    const isFollowing = following.includes(targetUser);
    followBtn.textContent = isFollowing ? "Following" : "Follow";
    followBtn.classList.toggle("profileBtn--on", isFollowing);
  }

  followBtn?.addEventListener("click", () => {
    if (!me || me === targetUser) return;

    const isFollowing = following.includes(targetUser);
    if (isFollowing) {
      following = following.filter(x => x !== targetUser);
      followersMap[targetUser] = Math.max(0, (followersMap[targetUser] || 0) - 1);
    } else {
      following = [targetUser, ...following];
      followersMap[targetUser] = (followersMap[targetUser] || 0) + 1;
    }

    saveFollowing(following);
    saveFollowersMap(followersMap);
    updateStats();
    updateFollowUI();
  });

  // posts render
  const wrap = qs("#profilePosts");
  const empty = qs("#emptyProfile");

  const all = loadPosts();
  let userPosts = all.filter(p => String(p.user || "").toLowerCase() === targetUser.toLowerCase());

  // stats
  function updateStats(){
    qs("#statPosts").textContent = String(userPosts.length);
    qs("#statFollowers").textContent = String(followersMap[targetUser] || 0);
    qs("#statFollowing").textContent = String(loadFollowing().length);
  }

  function render(list){
    wrap.innerHTML = list.map(postHTML).join("");
    const has = list.length > 0;
    empty.style.display = has ? "none" : "block";
  }

  // search inside profile
  const search = qs("#profileSearch");
  const clear = qs("#profileSearchClear");

  function applySearch(){
    const q = normalize(search?.value || "");
    if (!q){
      if (clear) clear.style.display = "none";
      render(userPosts);
      return;
    }
    if (clear) clear.style.display = "block";
    const filtered = userPosts.filter(p => {
      const text = normalize(p.text);
      const place = normalize(p.place);
      return text.includes(q) || place.includes(q);
    });
    render(filtered);
  }

  search?.addEventListener("input", applySearch);
  clear?.addEventListener("click", () => {
    search.value = "";
    applySearch();
    search.focus();
  });

  updateStats();
  updateFollowUI();
  applySearch();
});