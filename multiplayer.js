import * as THREE from 'three';

const PREFIX = 'lastcallbar-';
const ROOM = 'barhangout';
const qs = new URLSearchParams(location.search);
let code = (qs.get('room') || '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 20);
if (!code) { try { code = sessionStorage.getItem('lcRoom') || ''; } catch (e) {} }
const wantRoom = !!code;
if (!code) code = ROOM;

let ctx = null, peer = null, isHost = false, myId = '', entering = false;
const conns = new Map();
const others = new Map();
const bar = () => window.__bar || null;

const SHIRTS = [0xd94a4a, 0xf28a3d, 0xf2c14e, 0x58b368, 0x42b8c4, 0x3d7ad9, 0xb05fd1, 0xe87aa0, 0x2f3b52, 0xf4f4f4];
const SKINS = [0xf6d8bf, 0xf1c9a5, 0xd9a273, 0xa8734a, 0x7a4e32, 0x5c3a26];
const HATS = ['None', 'Cap', 'Beanie', 'Top hat', 'Long hair'];
let prof = { name: '', sh: SHIRTS[5], sk: SKINS[1], hat: 0 };
try { const s = JSON.parse(localStorage.getItem('lcProfile') || 'null'); if (s) prof = Object.assign(prof, s); } catch (e) {}
if (!prof.name) prof.name = 'Guest' + Math.floor(100 + Math.random() * 900);
const cleanName = n => String(n || 'Friend').replace(/[^\w \-.!?]/g, '').slice(0, 14) || 'Friend';
const saveProf = () => { try { localStorage.setItem('lcProfile', JSON.stringify(prof)); } catch (e) {} };
const myProf = () => ({ name: prof.name, sh: prof.sh, sk: prof.sk, hat: prof.hat });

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

if (wantRoom) loadPeerLib().catch(() => {});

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

function makeAvatar(p) {
  const g = new THREE.Group();
  const shirt = new THREE.MeshStandardMaterial({ color: p.sh, roughness: 0.7, emissive: p.sh, emissiveIntensity: 0.25 });
  const skin = new THREE.MeshStandardMaterial({ color: p.sk, roughness: 0.8, emissive: p.sk, emissiveIntensity: 0.15 });
  const pants = new THREE.MeshStandardMaterial({ color: 0x2a3550, roughness: 0.8, emissive: 0x101828, emissiveIntensity: 0.3 });
  const hatM = new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.7, emissive: 0x111111, emissiveIntensity: 0.3 });
  const hairM = new THREE.MeshStandardMaterial({ color: 0x4a2a14, roughness: 0.8, emissive: 0x2a1408, emissiveIntensity: 0.3 });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.5, 4, 10), shirt);
  body.position.y = 0.95; g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12), skin);
  head.position.y = 1.5; g.add(head);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.07, 8), skin);
  nose.rotation.x = -Math.PI / 2; nose.position.set(0, 1.49, -0.18); g.add(nose);
  if (p.hat === 1) {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), shirt);
    cap.position.y = 1.52; g.add(cap);
    const brim = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.02, 0.14), shirt);
    brim.position.set(0, 1.56, -0.2); g.add(brim);
  } else if (p.hat === 2) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.175, 12, 8, 0, Math.PI * 2, 0, Math.PI / 1.7), hatM);
    b.position.y = 1.51; g.add(b);
  } else if (p.hat === 3) {
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.13, 0.22, 14), hatM);
    crown.position.y = 1.76; g.add(crown);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.02, 16), hatM);
    rim.position.y = 1.65; g.add(rim);
  } else if (p.hat === 4) {
    const top = new THREE.Mesh(new THREE.SphereGeometry(0.175, 12, 8, 0, Math.PI * 2, 0, Math.PI / 1.8), hairM);
    top.position.y = 1.51; g.add(top);
    const back = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 0.22, 4, 8), hairM);
    back.position.set(0, 1.4, 0.07); g.add(back);
  }
  const legs = [-1, 1].map(s => {
    const q = new THREE.Group(); q.position.set(s * 0.1, 0.62, 0);
    const l = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.6, 8), pants);
    l.position.y = -0.3; q.add(l); g.add(q); return q;
  });
  const arms = [-1, 1].map(s => {
    const q = new THREE.Group(); q.position.set(s * 0.27, 1.2, 0);
    const a = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.045, 0.5, 8), shirt);
    a.position.y = -0.22; q.add(a); g.add(q); return q;
  });
  const tag = makeLabel(p.name, false, 1.1); tag.position.y = p.hat === 3 ? 2.15 : 1.95; g.add(tag);
  const bub = makeLabel('', true, 1.8); bub.position.y = p.hat === 3 ? 2.5 : 2.3; bub.visible = false; g.add(bub);
  ctx.scene.add(g);
  return { g, legs, arms, tag, bub };
}

function ensure(id, p) {
  let o = others.get(id);
  const np = p ? { name: cleanName(p.name), sh: +p.sh || SHIRTS[5], sk: +p.sk || SKINS[1], hat: +p.hat || 0 } : null;
  if (!o) {
    const pp = np || { name: 'Friend', sh: SHIRTS[5], sk: SKINS[1], hat: 0 };
    o = Object.assign(makeAvatar(pp), { p: pp, name: pp.name, bubT: 0, tx: 0, ty: 0, tz: 0, tr: 0, init: false, step: 0 });
    others.set(id, o);
  } else if (np && JSON.stringify(np) !== JSON.stringify(o.p)) {
    const old = o.g;
    const pos = old.position.clone(), rot = old.rotation.y;
    ctx.scene.remove(old);
    Object.assign(o, makeAvatar(np), { p: np, name: np.name });
    o.g.position.copy(pos); o.g.rotation.y = rot;
  }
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

/* ---------- shared bartender game ---------- */
const ST = ['empty', 'waiting', 'drinking', 'leaving'];
let snapT = 0;

function makeSnap() {
  const B = bar();
  return {
    t: 'g', tips: B.tips, served: B.served,
    c: B.custs.map(c => [
      Math.max(0, ST.indexOf(c.state)), c.beer, Math.round(c.patience || 0), c.hurry ? 1 : 0,
      c.sk.color.getHex(), c.sh.color.getHex(), c.pt.color.getHex(),
      +(c.t || 0).toFixed(1), +(c.total || 1).toFixed(1), +(c.fillAtServe || 1).toFixed(2),
      c.bub.visible ? 1 : 0, c.__bt || null
    ])
  };
}
function applySnap(d) {
  const B = bar();
  if (!B || !d || !Array.isArray(d.c)) return;
  B.setTips(d.tips | 0, d.served | 0);
  d.c.forEach((a, i) => {
    const c = B.custs[i];
    if (!c) return;
    const st = ST[a[0]] || 'empty';
    if (st === 'empty') {
      if (c.glass) { B.scene.remove(c.glass); c.glass = null; }
      c.g.visible = false; c.bub.visible = false; c.state = 'empty';
      return;
    }
    c.g.visible = true;
    c.sk.color.setHex(a[4]); c.sh.color.setHex(a[5]); c.pt.color.setHex(a[6]);
    c.beer = a[1]; c.patience = a[2]; c.state = st;
    if (a[11]) {
      const key = JSON.stringify(a[11]);
      if (c.__key !== key) { c.__key = key; B.drawBubble(c, a[11][0], a[11][1], a[11][2]); }
    }
    c.bub.visible = !!a[10];
    if (st === 'drinking') {
      if (!c.glass) {
        const pg = B.makeGameGlass(B.GS);
        pg.position.set(-1.1, B.counterY + 0.002, c.z);
        B.scene.add(pg); c.glass = pg;
      }
      B.setGlass(c.glass, a[9] * Math.max(0, a[7] / (a[8] || 1)), B.BEERS[a[1]].color);
    } else if (c.glass) { B.scene.remove(c.glass); c.glass = null; }
  });
}
function clearCustomers() {
  const B = bar();
  if (!B) return;
  B.custs.forEach(c => {
    if (c.glass) { B.scene.remove(c.glass); c.glass = null; }
    c.state = 'empty'; c.g.visible = false; c.bub.visible = false;
  });
}
function enterGuest() {
  const B = bar();
  if (!B || B.guest) return;
  B.guest = true;
  clearCustomers();
  B.guestServe = c => {
    const h = B.held;
    if (h.fill < 0.7) { B.flashHint('Fill the glass first (hold E at the tap)'); return; }
    if (h.beer !== c.beer) { B.flashHint('Wrong beer: they ordered ' + B.BEERS[c.beer].name); return; }
    sendAll({ t: 'serve', slot: B.custs.indexOf(c), beer: h.beer, fill: +h.fill.toFixed(2) });
    h.on = false; h.fill = 0;
    B.flashHint('Order sent to the host');
  };
}
function leaveGuest() {
  const B = bar();
  if (!B || !B.guest) return;
  B.guest = false;
  clearCustomers();
}
function hostServe(conn, d) {
  const B = bar();
  if (!B || B.guest) return;
  const c = B.custs[d.slot | 0];
  const beer = d.beer | 0, fill = Math.min(1, Math.max(0, +d.fill || 0));
  if (!c || c.state !== 'waiting' || c.beer !== beer || fill < 0.7) { try { conn.send({ t: 'nope' }); } catch (e) {} return; }
  const perfect = fill >= 0.9, fast = c.patience > 30;
  const tip = 5 + (perfect ? 2 : 0) + (fast ? 2 : 0);
  B.addTips(tip);
  const pg = B.makeGameGlass(B.GS);
  pg.position.set(-1.1, B.counterY + 0.002, c.z);
  B.setGlass(pg, fill, B.BEERS[beer].color); B.scene.add(pg);
  c.glass = pg; c.fillAtServe = fill; c.state = 'drinking'; c.total = c.t = 12 + Math.random() * 6;
  B.drawBubble(c, 'Cheers! +$' + tip, perfect ? 'Perfect pour' : 'Thanks', B.hex6(B.BEERS[beer].color));
  c.flashT = 2.2;
}

/* ---------- networking ---------- */
function onData(c, d) {
  if (!d || typeof d !== 'object') return;
  const from = isHost ? c.peer : (d.from || c.peer);
  if (d.t === 'hi') {
    const isNew = !others.has(from);
    const o = ensure(from, d.p);
    if (isNew) toast(o.name + ' joined the bar');
    if (isHost) {
      if (isNew) for (const [id, oo] of others) if (id !== from) c.send({ t: 'hi', from: id, p: oo.p });
      sendAll({ t: 'hi', from, p: o.p }, c.peer);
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
  } else if (d.t === 'g') {
    if (!isHost) applySnap(d);
  } else if (d.t === 'serve') {
    if (isHost) hostServe(c, d);
  } else if (d.t === 'nope') {
    const B = bar(); if (B) B.flashHint('Too late: that order changed');
  } else if (d.t === 'j') {
    const B = bar();
    if (B) B.setJuke(d.i | 0, !!d.on);
    if (isHost) sendAll({ t: 'j', i: d.i, on: d.on }, c.peer);
  }
}

function setupConn(c) {
  c.on('open', () => {
    conns.set(c.peer, c);
    c.send({ t: 'hi', p: myProf() });
    toast('Connected');
    if (!isHost) enterGuest();
    updateUI();
  });
  c.on('data', d => onData(c, d));
  let done = false;
  const gone = () => {
    if (done) return; done = true;
    conns.delete(c.peer);
    if (isHost) { sendAll({ t: 'bye', from: c.peer }, c.peer); removeOther(c.peer); }
    else {
      for (const id of [...others.keys()]) removeOther(id);
      leaveGuest();
      if (!conns.size) {
        try { peer.destroy(); } catch (e) {}
        peer = null;
        setTimeout(enterRoom, 1500);
      }
    }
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

const SLOTS = 3;
const slotId = i => PREFIX + code + (i ? '-' + i : '');
const sleep = ms => new Promise(r => setTimeout(r, ms));
let probePeer = null;

function getProbe() {
  return new Promise((res, rej) => {
    if (probePeer && probePeer.open) return res(probePeer);
    const p = new Peer();
    probePeer = p;
    p.on('open', () => res(p));
    p.on('error', e => { if (!p.open) rej(e); });
  });
}
function probe(i, ms) {
  return new Promise(async resolve => {
    let p;
    try { p = await getProbe(); } catch (e) { resolve('none'); return; }
    const id = slotId(i);
    const conn = p.connect(id, { reliable: true });
    let settled = false, t = 0;
    const onErr = e => { if (e && e.type === 'peer-unavailable' && String(e.message || '').includes(id)) finish('none'); };
    const finish = r => {
      if (settled) return;
      settled = true; clearTimeout(t);
      try { p.off('error', onErr); } catch (x) {}
      if (r === 'ok') { peer = p; isHost = false; probePeer = null; wirePeer(); }
      else { try { conn.close(); } catch (x) {} }
      resolve(r);
    };
    p.on('error', onErr);
    setupConn(conn);
    conn.on('open', () => finish('ok'));
    t = setTimeout(() => finish('stale'), ms || 12000);
  });
}
function stepDown(p) {
  toast('Another host has the bar. Joining them...', 4000);
  try { p.destroy(); } catch (x) {}
  if (peer === p) peer = null;
  isHost = false;
  conns.clear();
  for (const id of [...others.keys()]) removeOther(id);
  leaveGuest();
  updateUI();
  setTimeout(enterRoom, 800 + Math.random() * 2500);
}
function claim(i) {
  return new Promise(resolve => {
    const p = new Peer(slotId(i));
    let done = false;
    p.on('open', id => {
      if (done) return;
      done = true;
      peer = p; isHost = true; myId = id;
      wirePeer();
      toast('You are hosting the bar. Friends can join with the same link.', 4500);
      resolve(true);
    });
    p.on('error', e => {
      if (done) {
        if (e.type === 'unavailable-id') { stepDown(p); return; }
        if (['network', 'disconnected', 'socket-error', 'socket-closed'].includes(e.type)) { try { p.reconnect(); } catch (x) {} return; }
        toast('Error: ' + e.type + ' ' + String(e.message || '').slice(0, 60), 6000);
        return;
      }
      done = true;
      try { p.destroy(); } catch (x) {}
      resolve(false);
    });
  });
}
function dropProbe() { if (probePeer) { try { probePeer.destroy(); } catch (x) {} probePeer = null; } }
async function findRoom() {
  toast('Looking for the bar... (v7)', 3000);
  let stale0 = 0;
  for (let round = 0; round < 10; round++) {
    let r = await probe(0, 14000);
    if (r === 'ok') return;
    if (r === 'none') {
      if (await claim(0)) { dropProbe(); return; }
      continue;
    }
    toast('Connecting to the host...', 4000);
    if (++stale0 < 2) continue;
    for (let i = 1; i < SLOTS; i++) {
      r = await probe(i, 8000);
      if (r === 'ok') return;
      if (r === 'none') {
        if (await claim(i)) { dropProbe(); return; }
        r = await probe(i, 8000);
        if (r === 'ok') return;
      }
    }
  }
  dropProbe();
  toast('Could not reach the room. Try again in a minute.', 6000);
}
async function enterRoom() {
  if (entering || peer) return;
  entering = true;
  try { await loadPeerLib(); } catch (e) { toast('Multiplayer library failed to load'); entering = false; return; }
  try { await findRoom(); } catch (e) { toast('Could not join: ' + (e && e.type || e)); }
  entering = false;
}

async function invite() {
  try { sessionStorage.setItem('lcRoom', code); } catch (e) {}
  if (!peer) enterRoom();
  const link = location.origin + location.pathname + '?room=' + code;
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
  const m = prompt('Say something');
  if (!m) return;
  const txt = m.slice(0, 120);
  sendAll({ t: 'c', m: txt });
  toast('You: ' + txt, 4000);
}

/* ---------- UI ---------- */
let bInvite = null, bChat = null, bMe = null, panel = null;
function mkBtn(id, label, css, fn) {
  const b = document.createElement('div');
  b.className = 'btn'; b.id = id; b.textContent = label;
  b.style.cssText = css + ';width:70px;height:44px;border-radius:24px;font-size:12px;cursor:pointer';
  ['pointerdown', 'touchstart', 'touchend', 'mousedown'].forEach(ev => b.addEventListener(ev, e => e.stopPropagation(), { passive: true }));
  b.addEventListener('click', e => { e.stopPropagation(); fn(); });
  (document.getElementById('ui') || document.body).appendChild(b);
  return b;
}
function updateUI() {
  if (bChat) bChat.style.display = conns.size ? 'flex' : 'none';
  if (bInvite) bInvite.textContent = conns.size ? ('HERE ' + (others.size + 1)) : 'INVITE';
}

function hex(n) { return '#' + n.toString(16).padStart(6, '0'); }
function openProfile() {
  try { document.exitPointerLock(); } catch (e) {}
  if (panel) panel.remove();
  const d = Object.assign({}, prof);
  panel = document.createElement('div');
  panel.style.cssText = 'position:fixed;inset:0;z-index:20;background:#000c;display:flex;align-items:center;justify-content:center;font:14px monospace;color:#ffb870';
  const box = document.createElement('div');
  box.style.cssText = 'background:#1a0e08;border:2px solid #ff7a2a99;border-radius:14px;padding:14px;width:min(86vw,420px);max-height:90vh;overflow:auto';
  const row = (title, el) => { const r = document.createElement('div'); r.style.cssText = 'margin:8px 0'; const t = document.createElement('div'); t.textContent = title; t.style.marginBottom = '4px'; r.append(t, el); box.appendChild(r); };
  const name = document.createElement('input');
  name.value = d.name; name.maxLength = 14;
  name.style.cssText = 'width:100%;box-sizing:border-box;font:16px monospace;padding:8px;border-radius:8px;border:1px solid #ff7a2a99;background:#2a1810;color:#ffd9aa';
  name.addEventListener('input', () => { d.name = name.value; });
  ['keydown', 'keyup'].forEach(ev => name.addEventListener(ev, e => e.stopPropagation()));
  row('Name', name);
  const swatches = (list, key) => {
    const w = document.createElement('div'); w.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px';
    const draw = () => { [...w.children].forEach((s, i) => { s.style.outline = d[key] === list[i] ? '3px solid #fff' : 'none'; }); };
    list.forEach(v => { const s = document.createElement('div'); s.style.cssText = 'width:34px;height:34px;border-radius:50%;background:' + hex(v) + ';cursor:pointer'; s.addEventListener('click', () => { d[key] = v; draw(); }); w.appendChild(s); });
    draw(); return w;
  };
  row('Shirt', swatches(SHIRTS, 'sh'));
  row('Skin', swatches(SKINS, 'sk'));
  const hw = document.createElement('div'); hw.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px';
  const hdraw = () => { [...hw.children].forEach((s, i) => { s.style.background = d.hat === i ? '#ff7a2a' : '#2a1810'; s.style.color = d.hat === i ? '#1a0e08' : '#ffb870'; }); };
  HATS.forEach((h, i) => { const s = document.createElement('div'); s.textContent = h; s.style.cssText = 'padding:8px 10px;border:1px solid #ff7a2a99;border-radius:8px;cursor:pointer'; s.addEventListener('click', () => { d.hat = i; hdraw(); }); hw.appendChild(s); });
  hdraw();
  row('Hat / hair', hw);
  const bw = document.createElement('div'); bw.style.cssText = 'display:flex;gap:10px;margin-top:12px';
  const mk = (t, fn) => { const b = document.createElement('div'); b.textContent = t; b.style.cssText = 'flex:1;text-align:center;padding:12px;border:1px solid #ff7a2a99;border-radius:10px;cursor:pointer;background:#2a1810'; b.addEventListener('click', fn); bw.appendChild(b); };
  mk('Save', () => {
    prof = { name: cleanName(d.name) === 'Friend' && !d.name.trim() ? prof.name : cleanName(d.name), sh: d.sh, sk: d.sk, hat: d.hat };
    saveProf(); sendAll({ t: 'hi', p: myProf() });
    panel.remove(); panel = null; toast('Saved. You are ' + prof.name);
  });
  mk('Cancel', () => { panel.remove(); panel = null; });
  box.appendChild(bw);
  panel.appendChild(box);
  ['pointerdown', 'touchstart', 'touchend', 'mousedown', 'touchmove'].forEach(ev => panel.addEventListener(ev, e => e.stopPropagation(), { passive: true }));
  document.body.appendChild(panel);
}

function init() {
  const top = 'calc(86px + env(safe-area-inset-top))';
  bInvite = mkBtn('bInvite', 'INVITE', 'left:14px;top:' + top, invite);
  bMe = mkBtn('bMe', 'ME', 'left:14px;top:calc(140px + env(safe-area-inset-top))', openProfile);
  bChat = mkBtn('bChat', 'CHAT', 'left:14px;top:calc(194px + env(safe-area-inset-top));display:none', chat);
  addEventListener('keydown', e => {
    if (e.repeat || (e.target && e.target.tagName === 'INPUT')) return;
    if (e.code === 'KeyI') invite();
    else if (e.code === 'KeyY') setTimeout(chat, 30);
    else if (e.code === 'KeyP') setTimeout(openProfile, 30);
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && peer && peer.disconnected) { try { peer.reconnect(); } catch (e) {} }
  });
  const B = bar();
  if (B) B.onJuke = (i, on) => sendAll({ t: 'j', i, on: on ? 1 : 0 });
  if (wantRoom) enterRoom();
  else if (!matchMedia('(pointer:coarse)').matches) toast('Press I to invite, Y to chat, P for your look', 5000);
}

let lastT = performance.now(), sendT = 0, lx = 1e9, lz = 1e9, lr = 1e9, keepT = 0;
function tick() {
  const now = performance.now();
  const dt = Math.min(0.1, (now - lastT) / 1000);
  lastT = now;
  const cam = ctx.camera;

  sendT += dt; keepT += dt; snapT += dt;
  if (conns.size && sendT >= 0.1) {
    sendT = 0;
    const p = cam.position, r = cam.rotation.y;
    const moved = Math.abs(p.x - lx) > 0.01 || Math.abs(p.z - lz) > 0.01 || Math.abs(r - lr) > 0.01;
    if (moved || keepT > 1) {
      keepT = 0; lx = p.x; lz = p.z; lr = r;
      sendAll({ t: 's', x: +p.x.toFixed(3), y: +(p.y - 1.55).toFixed(3), z: +p.z.toFixed(3), r: +r.toFixed(3) });
    }
  }
  if (conns.size && isHost && snapT >= 0.25) {
    snapT = 0;
    const B = bar();
    if (B && !B.guest) sendAll(makeSnap());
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
