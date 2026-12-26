const API = "https://" + "bottt.hydes1337.workers.dev";
let me = null, allUsers = [], allMsgs = [], myGifts = [], activeChat = null;

const SHOP = [
  { name: "Plush Pepe", price: 500, anim: "https://lottiefiles.com", bg: "linear-gradient(135deg,#134e4a,#065f46)", icon: "🐸" },
  { name: "Durov's Cap", price: 1000, anim: "https://lottiefiles.com", bg: "linear-gradient(135deg,#1e3a8a,#3b82f6)", icon: "🧢" },
  { name: "Astral Shard", price: 2500, anim: "https://lottiefiles.com", bg: "linear-gradient(135deg,#4c1d95,#7c3aed)", icon: "🔮" },
  { name: "Royal Crown", price: 5000, anim: "https://lottiefiles.com", bg: "linear-gradient(135deg,#78350f,#d97706)", icon: "👑" }
];

const MODELS = ["Golden Edition", "Cyber Neon", "Void Dark", "Diamond Holo", "Emerald Glow"];
const BACKDROPS = [
  "linear-gradient(135deg,#f59e0b,#b45309)",
  "linear-gradient(135deg,#8b5cf6,#ec4899)",
  "linear-gradient(135deg,#10b981,#047857)",
  "linear-gradient(135deg,#06b6d4,#1d4ed8)",
  "linear-gradient(135deg,#18181b,#3f3f46)"
];

async function sendCode() {
  const phone = document.getElementById("i-phone").value.trim();
  document.getElementById("e-phone").textContent = "Отправка...";
  const r = await fetch(API + "/api/send-code", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ phone }) });
  const d = await r.json();
  if (!d.ok) return document.getElementById("e-phone").textContent = d.error;
  document.getElementById("s-phone").style.display = "none";
  document.getElementById("s-code").style.display = "flex";
  document.getElementById("a-desc").textContent = "Код отправлен в вашего Telegram-бота!";
}

async function verifyCode() {
  const phone = document.getElementById("i-phone").value.trim();
  const code = document.getElementById("i-code").value.trim();
  const r = await fetch(API + "/api/verify-code", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ phone, code }) });
  const d = await r.json();
  if (!d.ok) return document.getElementById("e-code").textContent = d.error;
  localStorage.setItem("creppy_user", JSON.stringify(d.user));
  startApp(d.user);
}

function resetAuth() {
  document.getElementById("s-code").style.display = "none";
  document.getElementById("s-phone").style.display = "flex";
}

function logout() {
  localStorage.removeItem("creppy_user");
  location.reload();
}

function startApp(user) {
  me = user;
  document.getElementById("auth").style.display = "none";
  document.getElementById("app").style.display = "flex";
  renderShop();
  syncState();
  setInterval(syncState, 3000);
}

async function syncState() {
  if (!me) return;
  const r = await fetch(API + "/api/state", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ tg_id: me.tg_id }) });
  const d = await r.json();
  if (!d.ok) return;
  me = d.user; myGifts = d.gifts; allUsers = d.users; allMsgs = d.messages;
  document.getElementById("m-name").innerHTML = `${me.first_name} ${me.is_admin ? '<span class="ver">✓</span>' : ''}`;
  document.getElementById("m-phone").textContent = `${me.phone} ${me.username ? '• @' + me.username : ''}`;
  document.getElementById("m-ava").textContent = (me.first_name || "C")[0].toUpperCase();
  document.getElementById("m-stars").textContent = me.stars;
  document.getElementById("m-grams").textContent = me.grams;
  document.getElementById("g-cnt").textContent = myGifts.length;
  renderUsers();
  if (activeChat) renderMessages();
}

function renderUsers() {
  const q = document.getElementById("q-user").value.toLowerCase();
  const list = document.getElementById("chat-list");
  list.innerHTML = "";
  allUsers.filter(u => (u.first_name + u.phone + (u.username || "")).toLowerCase().includes(q)).forEach(u => {
    const isMe = u.tg_id === me.tg_id;
    const title = isMe ? "Избранное (Saved Messages)" : u.first_name;
    const lastM = allMsgs.filter(m => (m.from_tg_id === u.tg_id && m.to_tg_id === me.tg_id) || (m.from_tg_id === me.tg_id && m.to_tg_id === u.tg_id)).pop();
    const div = document.createElement("div");
    div.className = "c-item" + (activeChat === u.tg_id ? " active" : "");
    div.onclick = () => selectChat(u.tg_id);
    div.innerHTML = `<div class="ava">${isMe ? "🔖" : (u.first_name || "U")[0].toUpperCase()}</div><div class="c-info"><div class="c-name">${title} ${u.is_admin ? '<span class="ver">✓</span>' : ''}</div><div class="c-prev">${lastM ? lastM.text : (u.username ? '@' + u.username : u.phone)}</div></div>`;
    list.appendChild(div);
  });
}

function selectChat(tgId) {
  activeChat = tgId;
  toggleDrawer(false);
  const u = allUsers.find(x => x.tg_id === tgId);
  if (!u) return;
  const isMe = u.tg_id === me.tg_id;
  document.getElementById("c-name").innerHTML = `${isMe ? "Избранное" : u.first_name} ${u.is_admin ? '<span class="ver">✓</span>' : ''}`;
  document.getElementById("c-sub").textContent = isMe ? "Облако Creppygram" : `${u.phone} ${u.username ? '• @' + u.username : ''}`;
  document.getElementById("c-ava").textContent = isMe ? "🔖" : (u.first_name || "U")[0].toUpperCase();
  document.getElementById("bar").style.display = "flex";
  document.getElementById("app").classList.add("open");
  renderUsers();
  renderMessages();
}

function closeChat() {
  activeChat = null;
  document.getElementById("app").classList.remove("open");
}

function renderMessages() {
  const area = document.getElementById("msgs");
  const msgs = allMsgs.filter(m => activeChat === me.tg_id ? (m.from_tg_id === me.tg_id && m.to_tg_id === me.tg_id) : ((m.from_tg_id === me.tg_id && m.to_tg_id === activeChat) || (m.from_tg_id === activeChat && m.to_tg_id === me.tg_id)));
  area.innerHTML = msgs.length ? "" : '<div style="margin:auto;color:var(--mut);font-size:14px;">Напишите первое сообщение в Creppygram!</div>';
  msgs.forEach(m => {
    const out = m.from_tg_id === me.tg_id;
    const t = new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const div = document.createElement("div");
    div.className = "msg " + (out ? "out" : "in");
    div.innerHTML = `${m.text}<div class="m-time">${t}</div>`;
    area.appendChild(div);
  });
  area.scrollTop = area.scrollHeight;
}

async function sendMsg() {
  const inp = document.getElementById("m-txt");
  const text = inp.value.trim();
  if (!text || !activeChat) return;
  inp.value = "";
  await fetch(API + "/api/send-msg", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ from_tg_id: me.tg_id, to_tg_id: activeChat, text }) });
  syncState();
}

function renderShop() {
  const grid = document.getElementById("shop-grid");
  grid.innerHTML = "";
  SHOP.forEach((item, i) => {
    const card = document.createElement("div");
    card.className = "g-card";
    card.style.background = item.bg;
    card.innerHTML = `<div class="l-box" id="sa-${i}" style="font-size:52px;line-height:86px;">${item.icon}</div><div style="font-weight:700;font-size:14px;">${item.name}</div><button onclick="buyGift('${item.name}',${item.price})" style="margin-top:8px;background:rgba(0,0,0,.45);padding:6px 12px;border-radius:10px;font-size:13px;font-weight:600;">⭐ ${item.price}</button>`;
    grid.appendChild(card);
    if (window.lottie) {
      const box = document.getElementById(`sa-${i}`);
      box.textContent = "";
      lottie.loadAnimation({ container: box, renderer: "svg", loop: true, autoplay: true, path: item.anim });
    }
  });
}

async function buyGift(name, price) {
  const r = await fetch(API + "/api/buy-gift", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ tg_id: me.tg_id, gift_name: name, price }) });
  const d = await r.json();
  if (!d.ok) return alert(d.error);
  alert("Подарок «" + name + "» куплен! Открой «Мои подарки», чтобы улучшить его в NFT.");
  syncState();
}

function renderMyGifts() {
  const grid = document.getElementById("gifts-grid");
  grid.innerHTML = myGifts.length ? "" : '<div style="grid-column:1/-1;color:var(--mut);text-align:center;">Пока нет подарков. Купи их в магазине!</div>';
  myGifts.forEach((g, i) => {
    const base = SHOP.find(x => x.name === g.gift_name) || SHOP[0];
    const card = document.createElement("div");
    card.className = "g-card";
    card.style.background = g.is_upgraded ? g.backdrop : "#242f3d";
    card.innerHTML = `<div class="tag">${g.is_upgraded ? 'NFT #' + g.id : 'Обычный'}</div><div class="l-box" id="ma-${i}" style="font-size:52px;line-height:86px;">${base.icon}</div><div style="font-weight:700;font-size:14px;">${g.gift_name}</div><div style="font-size:11px;color:rgba(255,255,255,.8);margin-top:2px;">${g.model}</div>${!g.is_upgraded ? `<button onclick="upgradeGift(${g.id})" style="margin-top:8px;background:#3390ec;padding:6px 10px;border-radius:10px;font-size:12px;font-weight:600;">✨ Улучшить (100 ⭐)</button>` : ''}`;
    grid.appendChild(card);
    if (window.lottie) {
      const box = document.getElementById(`ma-${i}`);
      box.textContent = "";
      lottie.loadAnimation({ container: box, renderer: "svg", loop: true, autoplay: true, path: base.anim });
    }
  });
}

async function upgradeGift(id) {
  const model = MODELS[Math.floor(Math.random() * MODELS.length)];
  const backdrop = BACKDROPS[Math.floor(Math.random() * BACKDROPS.length)];
  const r = await fetch(API + "/api/upgrade-gift", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ tg_id: me.tg_id, gift_id: id, model, backdrop }) });
  const d = await r.json();
  if (!d.ok) return alert(d.error);
  await syncState();
  renderMyGifts();
}

function toggleDrawer(s) { document.getElementById("drawer").style.display = s ? "flex" : "none"; }
function openModal(id) { if (id === "m-gifts") renderMyGifts(); document.getElementById(id).style.display = "flex"; }
function closeModal(id) { document.getElementById(id).style.display = "none"; }
const saved = localStorage.getItem("creppy_user");
if (saved) startApp(JSON.parse(saved));
