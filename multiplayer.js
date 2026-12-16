import * as THREE from 'three';

/*
  PeerJS P2P live multiplayer for Three.js.
  Uses free public PeerJS cloud signaling; state travels peer-to-peer over WebRTC.
*/

export function createMultiplayer({ scene, camera, onStatus, onChat }){
  const params = new URLSearchParams(window.location.search);
  const roomId = params.get('room');

  // Load PeerJS script dynamically if not already present
  function ensurePeerJS(cb){
    if (window.Peer) return cb();
    const s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js';
    s.onload = cb;
    s.onerror = () => onStatus?.('Failed to load multiplayer library');
    document.head.appendChild(s);
  }

  // Avatar creation for remote friend
  function makeFriendAvatar(){
    const g = new THREE.Group();
    g.visible = false;
    scene.add(g);

    const skinMat = new THREE.MeshStandardMaterial({ color: 0xf2c199, roughness: 0.7 });
    const shirtMat = new THREE.MeshStandardMaterial({ color: 0x9b59b6, roughness: 0.8 }); // vibrant purple
    const pantsMat = new THREE.MeshStandardMaterial({ color: 0x2c3e50, roughness: 0.8 });

    // Torso & legs
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.23, 0.58, 10), shirtMat);
    torso.position.y = 1.18;
    g.add(torso);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), skinMat);
    head.position.set(0, 1.64, 0.02);
    g.add(head);

    for (const sx of [-0.11, 0.11]){
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.06, 0.72, 8), pantsMat);
      leg.position.set(sx, 0.5, 0);
      g.add(leg);
    }

    // Nametag
    const canvas = document.createElement('canvas');
    canvas.width = 256; canvas.height = 64;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.roundRect ? ctx.roundRect(4, 4, 248, 56, 12) : ctx.rect(4, 4, 248, 56);
    ctx.fill();
    ctx.strokeStyle = '#9b59b6'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 24px monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('Friend', 128, 32);

    const tagTex = new THREE.CanvasTexture(canvas);
    tagTex.colorSpace = THREE.SRGBColorSpace;
    const tag = new THREE.Sprite(new THREE.SpriteMaterial({ map: tagTex, transparent: true, depthWrite: false }));
    tag.scale.set(0.8, 0.2, 1);
    tag.position.set(0, 2.0, 0);
    g.add(tag);

    // Floating speech bubble
    const bubCanvas = document.createElement('canvas');
    bubCanvas.width = 320; bubCanvas.height = 96;
    const bubCtx = bubCanvas.getContext('2d');
    const bubTex = new THREE.CanvasTexture(bubCanvas);
    bubTex.colorSpace = THREE.SRGBColorSpace;
    const bubble = new THREE.Sprite(new THREE.SpriteMaterial({ map: bubTex, transparent: true, depthWrite: false }));
    bubble.scale.set(1.1, 0.33, 1);
    bubble.position.set(0, 2.35, 0);
    bubble.visible = false;
    g.add(bubble);

    let bubTimer = 0;
    function showBubble(text){
      bubCtx.clearRect(0, 0, 320, 96);
      bubCtx.fillStyle = 'rgba(255, 255, 255, 0.95)';
      bubCtx.beginPath();
      bubCtx.roundRect ? bubCtx.roundRect(6, 6, 308, 84, 14) : bubCtx.rect(6, 6, 308, 84);
      bubCtx.fill();
      bubCtx.strokeStyle = '#1e293b'; bubCtx.lineWidth = 3; bubCtx.stroke();
      bubCtx.fillStyle = '#0f172a';
      bubCtx.font = 'bold 20px sans-serif';
      bubCtx.textAlign = 'center';
      bubCtx.textBaseline = 'middle';
      bubCtx.fillText(text.slice(0, 26), 160, 48);
      bubTex.needsUpdate = true;
      bubble.visible = true;
      bubTimer = 4.0;
    }

    return {
      group: g,
      targetPos: new THREE.Vector3(0, 0, 0),
      targetYaw: 0,
      showBubble,
      update(dt){
        if (!g.visible) return;
        g.position.lerp(this.targetPos, Math.min(1, dt * 10));
        let dy = this.targetYaw - g.rotation.y;
        dy = Math.atan2(Math.sin(dy), Math.cos(dy));
        g.rotation.y += dy * Math.min(1, dt * 10);
        if (bubTimer > 0){
          bubTimer -= dt;
          if (bubTimer <= 0) bubble.visible = false;
        }
      }
    };
  }

  let peer = null;
  let activeConn = null;
  const avatar = makeFriendAvatar();

  const PREFIX = 'lastcall-v1-';
  const myId = roomId ? null : (PREFIX + Math.random().toString(36).slice(2, 8));

  ensurePeerJS(() => {
    peer = new window.Peer(myId);

    peer.on('open', (id) => {
      if (roomId){
        onStatus?.('Connecting to friend...');
        const conn = peer.connect(roomId);
        bindConnection(conn);
      } else {
        onStatus?.('Multiplayer ready. Tap INVITE to play together.');
      }
    });

    peer.on('connection', (conn) => {
      onStatus?.('Friend joined!');
      bindConnection(conn);
    });

    peer.on('error', (err) => {
      console.warn('PeerJS error:', err);
      if (err.type === 'peer-unavailable') {
        onStatus?.('Room not found or friend disconnected.');
      }
    });
  });

  function bindConnection(conn){
    activeConn = conn;
    conn.on('open', () => {
      avatar.group.visible = true;
      onStatus?.('Connected with friend!');
    });
    conn.on('data', (data) => {
      if (data.t === 'pose'){
        avatar.targetPos.set(data.x, data.y, data.z);
        avatar.targetYaw = data.yaw;
      } else if (data.t === 'chat'){
        avatar.showBubble(data.msg);
        onChat?.(data.msg);
      }
    });
    conn.on('close', () => {
      avatar.group.visible = false;
      onStatus?.('Friend left the bar.');
    });
  }

  let sendTimer = 0;
  return {
    getRoomLink(){
      if (!peer || !peer.id) return null;
      const url = new URL(window.location.href);
      url.searchParams.set('room', peer.id);
      return url.toString();
    },
    sendChat(msg){
      if (activeConn && activeConn.open){
        activeConn.send({ t: 'chat', msg });
      }
    },
    update(dt, currentYaw){
      avatar.update(dt);
      if (!activeConn || !activeConn.open) return;
      sendTimer -= dt;
      if (sendTimer <= 0){
        sendTimer = 0.05; // 20 updates per second
        activeConn.send({
          t: 'pose',
          x: camera.position.x,
          y: 0,
          z: camera.position.z,
          yaw: currentYaw
        });
      }
    }
  };
}
