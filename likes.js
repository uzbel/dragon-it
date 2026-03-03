const SESSION_KEY = "dragon_session_v1";
const STORAGE = "dragon_posts_v2";

const qs = (s, p=document) => p.querySelector(s);
const norm = (s) => String(s||"").toLowerCase().trim();

function loadSession(){
  try{
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  }catch{ return null; }
}
function loadPosts(){
  try{ return JSON.parse(localStorage.getItem(STORAGE) || "[]"); }
  catch{ return []; }
}
function savePosts(arr){
  localStorage.setItem(STORAGE, JSON.stringify(arr));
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

function postHTML(p){
  return `
  <article class="card post" data-id="${p.id}">
    <div class="post__head">
      <div class="post__user">
        <div class="avatarSm">${String(p.user||"U")[0].toUpperCase()}</div>
        <div>
          <div class="post__name">${p.user}</div>
          <div class="post__sub">${p.place||""}</div>
        </div>
      </div>
      <div class="trendPill"><i class="fas fa-heart"></i> liked</div>
    </div>

    <div class="post__media">${mediaHTML(p)}</div>

    <div class="post__actions">
      <div class="post__left">
        <button class="iconBtn js-like">💖</button>
      </div>
    </div>

    <div class="post__body">
      <div class="caption"><span class="u">@${p.user}</span> ${p.text||""}</div>
      <div class="muted small">${p.time||""}</div>
    </div>
  </article>`;
}

document.addEventListener("DOMContentLoaded", () => {
  const session = loadSession();
  const me = session?.user ? String(session.user) : "";

  const av = qs("#userAvatar");
  if (me && av) av.textContent = me[0].toUpperCase();

  qs("#logoutBtn")?.addEventListener("click", () => {
    localStorage.removeItem(SESSION_KEY);
    window.location.href = "auth.html";
  });

  const wrap = qs("#likesPosts");
  const empty = qs("#likesEmpty");

  let posts = loadPosts();
  let liked = posts.filter(p => p.liked);

  function render(list){
    wrap.innerHTML = list.map(postHTML).join("");
    empty.style.display = list.length ? "none" : "block";
  }

  // search
  const search = qs("#likesSearch");
  const clear = qs("#likesClear");

  function apply(){
    const q = norm(search.value);
    if (!q){
      clear.style.display = "none";
      render(liked);
      return;
    }
    clear.style.display = "block";
    const f = liked.filter(p =>
      norm(p.user).includes(q) ||
      norm(p.place).includes(q) ||
      norm(p.text).includes(q)
    );
    render(f);
  }

  search?.addEventListener("input", apply);
  clear?.addEventListener("click", () => {
    search.value = "";
    apply();
    search.focus();
  });

  // unlike here
  document.addEventListener("click", (e) => {
    const btn = e.target.closest(".js-like");
    if (!btn) return;

    const postEl = e.target.closest("[data-id]");
    const id = postEl?.dataset.id;
    if (!id) return;

    const p = posts.find(x => x.id === id);
    if (!p) return;

    p.liked = false;
    p.likes = Math.max(0, (p.likes||0) - 1);
    savePosts(posts);

    posts = loadPosts();
    liked = posts.filter(x => x.liked);
    apply();
  });

  apply();
});