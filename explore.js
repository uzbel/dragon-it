// ===== DRAGON IT • Explore (Trend + Follow) =====
const SESSION_KEY = "dragon_session_v1";
const STORAGE = "dragon_posts_v2";

const FOLLOW_KEY = "dragon_following_v1";      // ["user1","user2"...]
const FOLLOWERS_KEY = "dragon_followers_v1";   // {"user1": 12, "user2": 3}

const qs = (s, p = document) => p.querySelector(s);

function loadSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
function loadPosts(){
  try { return JSON.parse(localStorage.getItem(STORAGE) || "[]"); }
  catch { return []; }
}
function normalize(s){ return String(s || "").toLowerCase().trim(); }

function loadFollowing(){
  try { return JSON.parse(localStorage.getItem(FOLLOW_KEY) || "[]"); }
  catch { return []; }
}
function saveFollowing(arr){
  localStorage.setItem(FOLLOW_KEY, JSON.stringify(arr));
}
function loadFollowersMap(){
  try { return JSON.parse(localStorage.getItem(FOLLOWERS_KEY) || "{}"); }
  catch { return {}; }
}
function saveFollowersMap(map){
  localStorage.setItem(FOLLOWERS_KEY, JSON.stringify(map));
}

function goProfile(username){
  const u = encodeURIComponent(String(username || "").trim());
  if (!u) return;
  window.location.href = `profile.html?u=${u}`;
}

function mediaHTML(p){
  if (p.file && p.fileType){
    if (String(p.fileType).startsWith("video")){
      return `<video class="postMediaEl" controls preload="metadata" src="${p.file}"></video>`;
    }
    return `<img class="postMediaEl" src="${p.file}" alt="post">`;
  }
  return `<div class="mediaPlaceholder">No media</div>`;
}

document.addEventListener("DOMContentLoaded", () => {
  const session = loadSession();
  const me = session?.user ? String(session.user) : "";

  // header avatar
  const userAvatar = qs("#userAvatar");
  if (me && userAvatar) {
    userAvatar.textContent = me[0].toUpperCase();
    userAvatar.style.cursor = "pointer";
    userAvatar.addEventListener("click", () => goProfile(me));
  }

  // logout
  qs("#logoutBtn")?.addEventListener("click", () => {
    localStorage.removeItem(SESSION_KEY);
    window.location.href = "auth.html";
  });

  const wrap = qs("#explorePosts");
  const empty = qs("#exploreEmpty");

  // state
  let allPosts = loadPosts();
  // trend sort: likes desc
  allPosts = allPosts.slice().sort((a,b) => (b.likes || 0) - (a.likes || 0));

  let following = loadFollowing();
  let followersMap = loadFollowersMap();

  // ensure keys exist
  for (const p of allPosts){
    const u = String(p.user || "").trim();
    if (!u) continue;
    if (followersMap[u] == null) followersMap[u] = 0;
  }
  saveFollowersMap(followersMap);

  function isFollowing(user){
    return following.includes(user);
  }

  function followBtnHTML(user){
    if (!me || me === user) return `<span class="followBadge muted small">You</span>`;
    const on = isFollowing(user);
    return `<button class="followBtn ${on ? "followBtn--on" : ""}" data-follow="${user}">
      ${on ? "Following" : "Follow"}
    </button>`;
  }

  function cardHTML(p){
    const user = String(p.user || "user");
    const place = String(p.place || "");
    const likes = Number(p.likes || 0);

    return `
      <article class="card post" data-id="${p.id}">
        <div class="post__head">
          <div class="post__user js-open-profile" data-user="${user}" title="Open profile">
            <div class="avatarSm">${user[0].toUpperCase()}</div>
            <div>
              <div class="post__name">${user}</div>
              <div class="post__sub">${place}</div>
            </div>
          </div>

          <div class="post__right">
            ${followBtnHTML(user)}
            <div class="trendPill" title="Likes">
              <i class="fas fa-fire"></i> ${likes}
            </div>
          </div>
        </div>

        <div class="post__media">${mediaHTML(p)}</div>

        <div class="post__body">
          <div class="caption">
            <span class="u js-open-profile" data-user="${user}">@${user}</span>
            ${p.text || ""}
          </div>
          <div class="muted small">
            Followers: <b>${followersMap[user] || 0}</b>
          </div>
        </div>
      </article>
    `;
  }

  function render(list){
    wrap.innerHTML = list.map(cardHTML).join("");
    empty.style.display = list.length ? "none" : "block";
  }

  // search
  const search = qs("#exploreSearch");
  const clear = qs("#exploreClear");

  function apply(){
    const q = normalize(search?.value || "");
    if (!q){
      if (clear) clear.style.display = "none";
      render(allPosts);
      return;
    }
    if (clear) clear.style.display = "block";

    const filtered = allPosts.filter(p => {
      const user = normalize(p.user);
      const place = normalize(p.place);
      const text = normalize(p.text);
      return user.includes(q) || place.includes(q) || text.includes(q);
    });

    render(filtered);
  }

  search?.addEventListener("input", apply);
  clear?.addEventListener("click", () => {
    search.value = "";
    apply();
    search.focus();
  });

  // clicks (profile + follow)
  document.addEventListener("click", (e) => {
    const prof = e.target.closest(".js-open-profile");
    if (prof){
      const u = prof.getAttribute("data-user") || "";
      goProfile(u);
      return;
    }

    const fb = e.target.closest("[data-follow]");
    if (fb){
      const target = fb.getAttribute("data-follow") || "";
      if (!me || !target || me === target) return;

      const on = following.includes(target);

      if (on){
        following = following.filter(x => x !== target);
        followersMap[target] = Math.max(0, (followersMap[target] || 0) - 1);
      } else {
        following = [target, ...following];
        followersMap[target] = (followersMap[target] || 0) + 1;
      }

      saveFollowing(following);
      saveFollowersMap(followersMap);

      // only update UI for this card (fast)
      fb.classList.toggle("followBtn--on", !on);
      fb.textContent = on ? "Follow" : "Following";

      // update follower text under this post
      const post = e.target.closest(".post");
      if (post){
        const followerLine = post.querySelector(".post__body b");
        if (followerLine) followerLine.textContent = String(followersMap[target] || 0);
      }
      return;
    }
  });

  // init
  apply();
});