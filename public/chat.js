const SESSION_KEY = "dragon_session_v1";
const CHAT_KEY = "dragon_chats_v1"; 
// format: { "me|other": [{from:"me", text:"hi", t:123}] }

const qs = (s,p=document)=>p.querySelector(s);
const norm = (s)=>String(s||"").toLowerCase().trim();

function loadSession(){
  try{
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  }catch{ return null; }
}
function loadChats(){
  try{ return JSON.parse(localStorage.getItem(CHAT_KEY) || "{}"); }
  catch{ return {}; }
}
function saveChats(obj){
  localStorage.setItem(CHAT_KEY, JSON.stringify(obj));
}
function keyPair(a,b){
  const A = String(a||"").trim();
  const B = String(b||"").trim();
  return [A,B].sort().join("|");
}
function nowTime(){
  const d = new Date();
  return d.toLocaleTimeString([], {hour:"2-digit", minute:"2-digit"});
}

document.addEventListener("DOMContentLoaded", () => {
  const session = loadSession();
  const me = session?.user ? String(session.user) : "user";

  const userAvatar = qs("#userAvatar");
  if (userAvatar) userAvatar.textContent = me[0].toUpperCase();

  qs("#logoutBtn")?.addEventListener("click", () => {
    localStorage.removeItem(SESSION_KEY);
    window.location.href = "auth.html";
  });

  const usersWrap = qs("#chatUsers");
  const msgsWrap = qs("#chatMsgs");
  const peerAvatar = qs("#peerAvatar");
  const peerName = qs("#peerName");
  const chatForm = qs("#chatForm");
  const chatInput = qs("#chatInput");

  const search = qs("#chatSearch");
  const clear = qs("#chatClear");

  let chats = loadChats();

  // demo users list
  const demoUsers = ["ali_dev","cyber_x","gamer_pro","dragon_it","islomff","rustam_dev","whitehat"];
  let peers = demoUsers.filter(u => u !== me);

  let activePeer = "";

  function ensureChat(peer){
    const k = keyPair(me, peer);
    if (!chats[k]) chats[k] = [];
    saveChats(chats);
  }

  function listItemHTML(u){
    const k = keyPair(me,u);
    const last = chats[k]?.slice(-1)[0];
    const lastText = last ? (last.from === me ? "You: " : "") + last.text : "No messages";
    return `
      <button class="chatUser ${activePeer===u ? "chatUser--active":""}" data-peer="${u}">
        <div class="avatarSm">${u[0].toUpperCase()}</div>
        <div class="chatUser__meta">
          <div class="chatUser__name">${u}</div>
          <div class="muted small chatUser__last">${lastText}</div>
        </div>
      </button>
    `;
  }

  function renderUsers(list){
    usersWrap.innerHTML = list.map(listItemHTML).join("");
  }

  function msgHTML(m){
    const mine = m.from === me;
    return `
      <div class="msg ${mine ? "msg--me" : "msg--other"}">
        <div class="msgBubble">${m.text}</div>
        <div class="msgTime">${m.time || ""}</div>
      </div>
    `;
  }

  function renderMsgs(peer){
    const k = keyPair(me, peer);
    const arr = chats[k] || [];
    msgsWrap.innerHTML = arr.length
      ? arr.map(msgHTML).join("")
      : `<div class="muted" style="padding:16px;">No messages yet.</div>`;
    msgsWrap.scrollTop = msgsWrap.scrollHeight;
  }

  function openPeer(peer){
    activePeer = peer;
    ensureChat(peer);

    peerAvatar.textContent = peer[0].toUpperCase();
    peerName.textContent = peer;

    renderUsers(peers);
    renderMsgs(peer);
    chatInput.focus();
  }

  // initial create chats for demo
  peers.forEach(p => ensureChat(p));
  chats = loadChats();

  renderUsers(peers);

  // search peers
  function applySearch(){
    const q = norm(search.value);
    if (!q){
      clear.style.display = "none";
      renderUsers(peers);
      return;
    }
    clear.style.display = "block";
    const filtered = peers.filter(u => norm(u).includes(q));
    renderUsers(filtered);
  }
  search?.addEventListener("input", applySearch);
  clear?.addEventListener("click", () => {
    search.value = "";
    applySearch();
    search.focus();
  });

  // click peer
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-peer]");
    if (!btn) return;
    openPeer(btn.getAttribute("data-peer"));
  });

  // new chat
  qs("#newChatBtn")?.addEventListener("click", () => {
    const u = prompt("Username yoz (masalan: hacker_01)");
    if (!u) return;
    const name = String(u).trim();
    if (!name || name === me) return;

    if (!peers.includes(name)) peers = [name, ...peers];
    ensureChat(name);
    chats = loadChats();
    openPeer(name);
  });

  // send message
  chatForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!activePeer) return;

    const text = (chatInput.value || "").trim();
    if (!text) return;

    const k = keyPair(me, activePeer);
    chats[k] = chats[k] || [];
    chats[k].push({ from: me, text, t: Date.now(), time: nowTime() });
    saveChats(chats);

    chatInput.value = "";
    renderMsgs(activePeer);
    renderUsers(peers);
  });
});