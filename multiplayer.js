import * as THREE from 'three';

const PREFIX = 'lastcallbar-';
const qs = new URLSearchParams(location.search);
let code = (qs.get('room') || '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 12);
const joining = !!code;

let ctx = null, peer = null, isHost = false, myId = '';
const conns = new Map();
const others = new Map();
let myName = '';
try { myName = localStorage.getItem('lcName') || ''; } catch (e) {}
if (!myName) myName = 'Guest' + Math.floor(100 + Math.random() * 900);

let toastEl = null, toastTimer = 0;
function toast(msg, ms = 3500) {
  if (!toastEl) {
    toastEl = document.createElement('div');
    toastEl.style.cssText = 'position:fixed;left:50%;top:calc(14px + env(safe-area-inset-top));transform:translateX(-50%);max-width:80vw;background:#1a0e08cc;color:#ffb870;border:1px solid #ff7a2a88;border-radius:10px;padding:8px 14px;font:13px monospace;z-index:8;pointer-events:none;text-align:center;display:none';
    document.body.appendChild(toastEl);
  }
  toastEl.textContent = msg;
  toastEl.style.display = 'block';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toastEl.style.display = 'none'; }, ms);
}

function loadPeerLib() {
  return new Promise((res, rej) => {
    if (window.Peer) return res();
    const s = document.createElement('script');
    s.src = 'https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js';
    s.onload = res;
    s.onerror = () => rej(new Error('Could not load PeerJS'));
    document.head.appendChild(s);
  });
}

function hash(str) { let h = 0; for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0; return Math.abs(h); }
const cleanName = n => String(n || 'Friend').replace(/[^\w \-.!?]/g, '').slice(0, 14) || 'Friend';

function drawLabel(canvas, text, bubble) {
  const g = canvas.getContext('2d');
  g.clearRect(0, 0, canvas.width, canvas.height);
  g.font = bubble ? 'bold 30px monospace' : 'bold 34px monospace';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const w = Math.min(canvas.width - 8, g.measureText(text).width + 40);
  const x = (canvas.width - w) / 2, y = 8, h = canvas.height - 16;
  g.fillStyle = bubble ? '#fff8e8ee' : '#1a0e08cc';
  g.beginPath();
  if (g.roundRect) g.roundRect(x, y, w, h, 22); else g.rect(x, y, w, h);
  g.fill();
  g.fillStyle = bubble ? '#1a0e08' : '#ffb870';
  g.fillText(text, canvas.width / 2, canvas.height / 2 + 2, canvas.width - 50);
}
function makeLabel(text, bubble, scaleX) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 96;
  drawLabel(c, text, bubble);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, fog: false, depthWrite: false }));
  sp.scale.set(scaleX, scaleX * 96 / 512, 1);
  sp.userData = { canvas: c, tex };
  return sp;
}
function setLabel(sp, text, bubble) { drawLabel(sp.userData.canvas, text, bubble); sp.userData.tex.needsUpdate = true; }

function makeAvatar(id, name) {
  const g = new THREE.Group();
  const col = new THREE.Color().setHSL((hash(id) % 360) / 360, 0.6, 0.5);
  const shirt = new THREE.MeshStandardMaterial({ color: col, roughness: 0.7, emissive: col, emissiveIntensity: 0.25 });
  const skin = new THREE.MeshStandardMaterial({ color: 0xe8b890, roughness: 0.8, emissive: 0x6a4020, emissiveIntensity: 0.3 });
  const pants = new THREE.MeshStandardMaterial({ color: 0x2a3550, roughness: 0.8, emissive: 0x101828, emissiveIntensity: 0.3 });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.5, 4, 10), shirt);
  body.position.y = 0.95; g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12), skin);
  head.position.y = 1.5; g.add(head);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.07, 8), skin);
  nose.rotation.x = -Math.PI / 2; nose.position.set(0, 1.49, -0.18); g.add(nose);
  const legs = [-1, 1].map(s => {
    const p = new THREE.Group(); p.position.set(s * 0.1, 0.62, 0);
    const l = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.6, 8), pants);
    l.position.y = -0.3; p.add(l); g.add(p); return p;
  });
  const arms = [-1, 1].map(s => {
    const p = new THREE.Group(); p.position.set(s * 0.27, 1.2, 0);
    const a = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.045, 0.5, 8), shirt);
    a.position.y = -0.22; p.add(a); g.add(p); return p;
  });
  const tag = makeLabel(name, false, 1.1); tag.position.y = 1.95; g.add(tag);
  const bub = makeLabel('', true, 1.8); bub.position.y = 2.3; bub.visible = false; g.add(bub);
  ctx.scene.add(g);
  return { g, legs, arms, tag, bub, bubT: 0, name, tx: 0, ty: 0, tz: 0, tr: 0, init: false, step: 0 };
}

function ensure(id, name) {
  let o = others.get(id);
  if (!o) { o = makeAvatar(id, cleanName(name)); others.set(id, o); }
  else if (name && cleanName(name) !== o.name) { o.name = cleanName(name); setLabel(o.tag, o.name, false); }
  return o;
}
function removeOther(id) {
  const o = others.get(id);
  if (!o) return;
  ctx.scene.remove(o.g);
  others.delete(id);
  toast(o.name + ' left the bar');
}

function sendAll(msg, exceptId) {
  for (const [id, c] of conns) if (id !== exceptId && c.open) { try { c.send(msg); } catch (e) {} }
}

function onData(c, d) {
  if (!d || typeof d !== 'object') return;
  const from = isHost ? c.peer : (d.from || c.peer);
  if (d.t === 'hi') {
    const isNew = !others.has(from);
    const o = ensure(from, d.name);
    if (isNew) toast(o.name + ' joined the bar');
    if (isHost) {
      if (isNew) for (const [id, oo] of others) if (id !== from) c.send({ t: 'hi', from: id, name: oo.name });
      sendAll({ t: 'hi', from, name: o.name }, c.peer);
    }
  } else if (d.t === 's') {
    const o = ensure(from);
    o.tx = +d.x || 0; o.ty = +d.y || 0; o.tz = +d.z || 0; o.tr = +d.r || 0;
    if (!o.init) { o.init = true; o.g.position.set(o.tx, o.ty, o.tz); o.g.rotation.y = o.tr; }
    if (isHost) sendAll({ t: 's', from, x: d.x, y: d.y, z: d.z, r: d.r }, c.peer);
  } else if (d.t === 'c') {
    const o = ensure(from);
    const m = String(d.m || '').slice(0, 120);
    setLabel(o.bub, m, true); o.bub.visible = true; o.bubT = 7;
    toast(o.name + ': ' + m, 5000);
    if (isHost) sendAll({ t: 'c', from, m }, c.peer);
  } else if (d.t === 'bye') {
    removeOther(from);
  }
}

function setupConn(c) {
  c.on('open', () => {
    conns.set(c.peer, c);
    c.send({ t: 'hi', name: myName });
    toast('Connected');
    updateUI();
  });
  c.on('data', d => onData(c, d));
  const gone = () => {
    conns.delete(c.peer);
    if (isHost) { sendAll({ t: 'bye', from: c.peer }, c.peer); removeOther(c.peer); }
    else { for (const id of [...others.keys()]) removeOther(id); }
    updateUI();
  };
  c.on('close', gone);
  c.on('error', gone);
}

function wirePeer() {
  peer.on('open', id => { myId = id; });
  peer.on('connection', setupConn);
  peer.on('disconnected', () => { try { peer.reconnect(); } catch (e) {} });
}

async function startHost() {
  if (peer) return;
  isHost = true;
  try { await loadPeerLib(); } catch (e) { toast('Multiplayer library failed to load'); return; }
  peer = new Peer(PREFIX + code);
  wirePeer();
  peer.on('open', () => toast('Room open. Waiting for your friend...', 5000));
  peer.on('error', e => {
    if (e.type === 'unavailable-id') { toast('That room code is taken. Reload and try again.'); }
    else toast('Network error: ' + e.type);
  });
}

async function startJoin() {
  try { await loadPeerLib(); } catch (e) { toast('Multiplayer library failed to load'); return; }
  peer = new Peer();
  wirePeer();
  let tries = 0;
  const attempt = () => {
    if (conns.size || tries >= 12) { if (!conns.size) toast('Nobody is in that room yet. Ask your friend to tap INVITE again.', 6000); return; }
    tries++;
    setupConn(peer.connect(PREFIX + code, { reliable: true }));
    setTimeout(attempt, 4000);
  };
  peer.on('open', () => { toast('Joining the bar...'); attempt(); });
  peer.on('error', e => { if (e.type !== 'peer-unavailable') toast('Network error: ' + e.type); });
}

async function invite() {
  if (!code) code = Math.random().toString(36).slice(2, 7);
  const link = location.origin + location.pathname + '?room=' + code;
  if (!peer) startHost();
  try {
    if (navigator.share) {
      await navigator.share({ title: 'Last Call Bar Tapper', text: 'Meet me at the bar!', url: link });
      toast('Invite sent. Keep this page open.');
      return;
    }
  } catch (e) { if (e && e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(link); toast('Link copied. Send it to your friend and keep this page open.', 5000); }
  catch (e) { prompt('Copy this link and send it to your friend:', link); }
}

function chat() {
  if (!conns.size) { toast('Nobody is here yet. Tap INVITE first.'); return; }
  try { document.exitPointerLock(); } catch (e) {}
  const m = prompt('Say something (or /name Bob)');
  if (!m) return;
  if (m.startsWith('/name ')) {
    myName = cleanName(m.slice(6));
    try { localStorage.setItem('lcName', myName); } catch (e) {}
    sendAll({ t: 'hi', name: myName }); toast('You are now ' + myName); return;
  }
  const txt = m.slice(0, 120);
  sendAll({ t: 'c', m: txt });
  toast('You: ' + txt, 4000);
}

let bInvite = null, bChat = null;
function mkBtn(id, label, css, fn) {
  const b = document.createElement('div');
  b.className = 'btn'; b.id = id; b.textContent = label;
  b.style.cssText = css + ';width:70px;border-radius:24px;font-size:12px;cursor:pointer';
  ['pointerdown', 'touchstart', 'touchend', 'mousedown'].forEach(ev => b.addEventListener(ev, e => e.stopPropagation(), { passive: true }));
  b.addEventListener('click', e => { e.stopPropagation(); fn(); });
  (document.getElementById('ui') || document.body).appendChild(b);
  return b;
}
function updateUI() {
  if (bChat) bChat.style.display = conns.size ? 'flex' : 'none';
  if (bInvite) bInvite.textContent = conns.size ? ('HERE ' + (others.size + 1)) : 'INVITE';
}

function init() {
  const top = 'calc(86px + env(safe-area-inset-top))';
  bInvite = mkBtn('bInvite', 'INVITE', 'left:14px;top:' + top, invite);
  bChat = mkBtn('bChat', 'CHAT', 'left:14px;top:calc(166px + env(safe-area-inset-top));display:none', chat);
  bInvite.style.height = '44px'; bChat.style.height = '44px';
  addEventListener('keydown', e => {
    if (e.repeat) return;
    if (e.code === 'KeyI') invite();
    else if (e.code === 'KeyY') setTimeout(chat, 30);
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && peer && peer.disconnected) { try { peer.reconnect(); } catch (e) {} }
  });
  if (joining) startJoin();
  else if (!isTouchDevice()) toast('Press I to invite a friend, Y to chat', 5000);
}
function isTouchDevice() { return matchMedia('(pointer:coarse)').matches; }

let lastT = performance.now(), sendT = 0, lx = 1e9, lz = 1e9, lr = 1e9, keepT = 0;
function tick() {
  const now = performance.now();
  const dt = Math.min(0.1, (now - lastT) / 1000);
  lastT = now;
  const cam = ctx.camera;

  sendT += dt; keepT += dt;
  if (conns.size && sendT >= 0.1) {
    sendT = 0;
    const p = cam.position, r = cam.rotation.y;
    const moved = Math.abs(p.x - lx) > 0.01 || Math.abs(p.z - lz) > 0.01 || Math.abs(r - lr) > 0.01;
    if (moved || keepT > 1) {
      keepT = 0; lx = p.x; lz = p.z; lr = r;
      sendAll({ t: 's', x: +p.x.toFixed(3), y: +(p.y - 1.55).toFixed(3), z: +p.z.toFixed(3), r: +r.toFixed(3) });
    }
  }

  const k = 1 - Math.exp(-dt * 10);
  for (const o of others.values()) {
    const g = o.g;
    const dx = o.tx - g.position.x, dz = o.tz - g.position.z;
    const moving = Math.hypot(dx, dz) > 0.03;
    g.position.x += dx * k; g.position.z += dz * k; g.position.y += (o.ty - g.position.y) * k;
    let da = ((o.tr - g.rotation.y + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    g.rotation.y += da * k;
    if (moving) o.step += dt * 9;
    const sw = moving ? Math.sin(o.step) * 0.6 : 0;
    o.legs[0].rotation.x = sw; o.legs[1].rotation.x = -sw;
    o.arms[0].rotation.x = -sw * 0.7; o.arms[1].rotation.x = sw * 0.7;
    if (o.bubT > 0) { o.bubT -= dt; if (o.bubT <= 0) o.bub.visible = false; }
  }
}

let sceneSeen = null;
const SP = THREE.Scene.prototype, CP = THREE.PerspectiveCamera.prototype;
const origSceneUpdate = SP.updateMatrixWorld;
const origCamUpdate = CP.updateMatrixWorld;
SP.updateMatrixWorld = function (force) {
  if (!sceneSeen) sceneSeen = this;
  return origSceneUpdate.call(this, force);
};
CP.updateMatrixWorld = function (force) {
  const r = origCamUpdate.call(this, force);
  if (!ctx) {
    if (sceneSeen) {
      ctx = { scene: sceneSeen, camera: this };
      try { init(); } catch (e) { console.warn('multiplayer init', e); }
    }
  } else if (this === ctx.camera) {
    try { tick(); } catch (e) { console.warn('multiplayer tick', e); }
  }
  return r;
};
