// ================== CONFIG ==================
const SESSION_KEY_APP = window.SESSION_KEY || "dragon_session_v1";
const STORAGE = "dragon_posts_v2";
const MAX_BYTES = 8 * 1024 * 1024;

// ================== HELPERS ==================
const qs = (s, p = document) => p.querySelector(s);

function loadSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY_APP);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function loadPosts() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE) || "[]");
  } catch {
    return [];
  }
}

function savePosts(arr) {
  localStorage.setItem(STORAGE, JSON.stringify(arr));
}

function uid() {
  return (crypto?.randomUUID
    ? crypto.randomUUID()
    : ("id_" + Date.now() + "_" + Math.random().toString(16).slice(2)));
}

// ================== APP ==================
document.addEventListener("DOMContentLoaded", () => {
  const session = loadSession();

  // ===== LOGIN GUARD =====
  if (!session?.user) {
    window.location.href = "auth.html";
    return;
  }

  // ===== HEADER / SIDEBAR USER INFO =====
  const userAvatar = qs("#userAvatar");
  const userInfo = qs("#userInfo");

  if (userAvatar) userAvatar.textContent = String(session.user)[0].toUpperCase();
  if (userInfo) userInfo.textContent = `${session.user} • dev • cyber • gamer`;

  // ===== NAV (Home/Explore/Chat/Likes) =====
  qs("#openExplore")?.addEventListener("click", () => (window.location.href = "explore.html"));
  qs("#openChat")?.addEventListener("click", () => (window.location.href = "chat.html"));
  qs("#openLikes")?.addEventListener("click", () => (window.location.href = "likes.html"));
  qs("#openHome")?.addEventListener("click", () => (window.location.href = "index.html"));

  // ===== LOGOUT =====
  qs("#logoutBtn")?.addEventListener("click", () => {
    localStorage.removeItem(SESSION_KEY_APP);
    window.location.href = "auth.html";
  });

  // ===== POSTS WRAP =====
  const postsWrap = qs("#posts");
  if (!postsWrap) {
    console.error("❌ #posts topilmadi. index.html ichida <div id='posts'></div> bo‘lishi shart!");
    return;
  }

  // ===== MODAL ELEMENTS =====
  const modal = qs("#createModal");
  const openBtn = qs("#openCreate");
  const closeOverlay = qs("#closeCreate");
  const closeX = qs("#xCreate");

  const fileInp = qs("#postFile");
  const preview = qs("#postPreview"); // index.html da #postPreview
  const createBtn = qs("#createPostBtn");

  const textInp = qs("#postText");
  const userInp = qs("#postUser");
  const placeInp = qs("#postPlace");

  let currentFileData = "";
  let currentFileType = "";

  function clearPreview() {
    currentFileData = "";
    currentFileType = "";
    if (fileInp) fileInp.value = "";
    if (preview) preview.innerHTML = `<div class="previewEmpty muted">No file selected</div>`;
  }

  function openModal() {
    if (!modal) return;
    modal.classList.add("modal--open");

    if (userInp && !userInp.value.trim()) userInp.value = session.user;
    if (placeInp && !placeInp.value.trim()) placeInp.value = "DRAGON IT";

    textInp?.focus();
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove("modal--open");
    clearPreview();
  }

  openBtn?.addEventListener("click", openModal);
  closeOverlay?.addEventListener("click", closeModal);
  closeX?.addEventListener("click", closeModal);

  // ESC bilan yopish
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal?.classList.contains("modal--open")) closeModal();
  });

  // ===== FILE PREVIEW =====
 fileInp?.addEventListener("change", (e) => {
  const f = e.target.files?.[0];
  if (!f) return clearPreview();

  if (f.size > MAX_BYTES) {
    alert("File katta! 8MBdan kichik qo‘y.");
    return clearPreview();
  }

  const isVideo = f.type.startsWith("video/");
  const isImage = f.type.startsWith("image/");

  if (!isVideo && !isImage) {
    alert("Faqat rasm yoki video mumkin!");
    return clearPreview();
  }

  const reader = new FileReader();
  reader.onload = () => {
    currentFileData = String(reader.result || "");
    currentFileType = f.type || "";

    if (!preview) return;

    if (isVideo) {
      preview.innerHTML = `
        <video controls preload="metadata" playsinline>
          <source src="${currentFileData}" type="${currentFileType}">
        </video>
      `;
    } else {
      preview.innerHTML = `<img src="${currentFileData}" alt="preview">`;
    }
  };

  reader.readAsDataURL(f);
});

  // ===== POSTS DATA =====
  let posts = loadPosts();
  if (!posts.length) {
    posts = [{
      id: uid(),
      user: session.user,
      place: "Community",
      text: "Demo post 🔥 (➕ bosib rasm/video qo‘sh)",
      likes: 12,
      liked: false,
      time: "just now",
      file: "",
      fileType: ""
    }];
    savePosts(posts);
  }

  // ===== TEMPLATE =====
  function postHTML(p) {
    const media = (p.file && p.fileType)
      ? (String(p.fileType).startsWith("video")
        ? `<video class="postMediaEl" controls preload="metadata" src="${p.file}"></video>`
        : `<img class="postMediaEl" src="${p.file}" alt="post">`)
      : `<div class="mediaPlaceholder">No media • Use ➕ to add</div>`;

    const avatarLetter = String(p.user || "U")[0].toUpperCase();

    return `
      <article class="card post" data-id="${p.id}">
        <div class="post__head">
          <div class="post__user">
            <div class="avatarSm">${avatarLetter}</div>
            <div>
              <div class="post__name">${p.user || ""}</div>
              <div class="post__sub">${p.place || ""}</div>
            </div>
          </div>
          <button class="iconBtn" title="More">⋯</button>
        </div>

        <div class="post__media">${media}</div>

        <div class="post__actions">
          <div class="post__left">
            <button class="iconBtn js-like" title="Like">${p.liked ? "💖" : "♥"}</button>
            <button class="iconBtn js-comment" title="Comment">💬</button>
            <button class="iconBtn" title="Share">↗</button>
          </div>
          <button class="iconBtn" title="Save">🔖</button>
        </div>

        <div class="post__body">
          <div class="likes"><span class="js-like-count">${p.likes || 0}</span> likes</div>
          <div class="caption"><span class="u">@${p.user || ""}</span> ${p.text || ""}</div>
          <div class="time">${p.time || ""}</div>
        </div>
      </article>
    `;
  }

  function render() {
    postsWrap.innerHTML = posts.map(postHTML).join("");
  }

  // ===== LIKE (delegation) =====
  document.addEventListener("click", (e) => {
    const likeBtn = e.target.closest(".js-like");
    if (!likeBtn) return;

    const postEl = e.target.closest("[data-id]");
    if (!postEl) return;

    const id = postEl.dataset.id;
    const p = posts.find(x => x.id === id);
    if (!p) return;

    p.liked = !p.liked;
    p.likes = (p.likes || 0) + (p.liked ? 1 : -1);
    if (p.likes < 0) p.likes = 0;

    savePosts(posts);

    likeBtn.textContent = p.liked ? "💖" : "♥";
    const cnt = postEl.querySelector(".js-like-count");
    if (cnt) cnt.textContent = String(p.likes);
  });

  // ===== CREATE POST =====
  createBtn?.addEventListener("click", () => {
    const user = (userInp?.value || "").trim() || session.user;
    const place = (placeInp?.value || "").trim() || "DRAGON IT";
    const text = (textInp?.value || "").trim();

    if (!text && !currentFileData) {
      alert("Text yoki rasm/video qo‘sh!");
      return;
    }

    const newPost = {
      id: uid(),
      user,
      place,
      text,
      likes: 0,
      liked: false,
      time: "just now",
      file: currentFileData || "",
      fileType: currentFileType || ""
    };

    posts = [newPost, ...posts];
    savePosts(posts);
    render();

    if (textInp) textInp.value = "";
    clearPreview();
    closeModal();
  });

  // ===== INIT =====
  render();
});