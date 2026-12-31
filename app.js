import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// =========================================================
// CONFIGURATION (Easy to customize!)
// =========================================================
const CONFIG = {
  walkSpeed: 7.2,
  turnSpeed: 9.0,
  flowerPickDistance: 2.8,
  arrowTriggerDistance: 3.2,
  // Wish delivery: paste your Web3Forms access_key OR a Formspree/Discord webhook URL
  web3formsKey: '7d3f15be-f70d-4184-836b-af841e743e4a',
  wishEndpoint: '',
  // Instagram Thanks button
  instagramUsername: 'nirajff_999',
  thanksMessage: 'Thank you so much Niraj, the garden was really cute! 🌷✨',
};

// Her name comes from the link: index.html?name=Priya
const herName = (new URLSearchParams(location.search).get('name') || '').trim().slice(0, 20);
if (herName) document.querySelectorAll('.her-name').forEach((el) => { el.textContent = herName; });

// =========================================================
// RENDERER, SCENE & CAMERA
// =========================================================
const container = document.getElementById('canvas-container');
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.98;
renderer.outputColorSpace = THREE.SRGBColorSpace;
container.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x070b1e);
scene.fog = new THREE.FogExp2(0x0b1029, 0.0042);

const camera = new THREE.PerspectiveCamera(54, window.innerWidth / window.innerHeight, 0.1, 1000);

// Ambient + Moonlight
const hemiLight = new THREE.HemisphereLight(0x8aa8ff, 0x1a2e1a, 0.55);
scene.add(hemiLight);

const moonLight = new THREE.DirectionalLight(0xa8c6ff, 0.65);
moonLight.position.set(-40, 80, -60);
scene.add(moonLight);

function makeGlowSprite() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.35, 'rgba(255,240,190,0.7)');
  g.addColorStop(1, 'rgba(255,240,190,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  return tex;
}
const glowSprite = makeGlowSprite();

// =========================================================
// TWINKLING STARFIELD & FLOATING FIREFLIES
// =========================================================
function createStarfield() {
  const count = 1400;
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI * 0.45;
    const r = 320 + Math.random() * 120;
    pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    pos[i * 3 + 1] = r * Math.cos(phi) + 15;
    pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({
    color: 0xfff4d6,
    size: 2.2,
    map: glowSprite,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
  });
  const stars = new THREE.Points(geo, mat);
  scene.add(stars);
  return stars;
}
const stars = createStarfield();

// Floating garden fireflies/sparkles
const fireflyCount = 420;
const fireflyPos = new Float32Array(fireflyCount * 3);
const fireflyBase = [];
for (let i = 0; i < fireflyCount; i++) {
  const x = (Math.random() - 0.5) * 145;
  const y = 1.0 + Math.random() * 6.5;
  const z = (Math.random() - 0.5) * 165;
  fireflyPos[i * 3] = x;
  fireflyPos[i * 3 + 1] = y;
  fireflyPos[i * 3 + 2] = z;
  fireflyBase.push({ x, y, z, phase: Math.random() * Math.PI * 2, speed: 0.6 + Math.random() * 1.2 });
}
const fireflyGeo = new THREE.BufferGeometry();
fireflyGeo.setAttribute('position', new THREE.BufferAttribute(fireflyPos, 3));
const fireflyMat = new THREE.PointsMaterial({
  color: 0xffe28a,
  size: 0.42,
  map: glowSprite,
  transparent: true,
  opacity: 0.85,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
});
const fireflies = new THREE.Points(fireflyGeo, fireflyMat);
scene.add(fireflies);

// Moon with a soft halo
function glow(color, size, opacity = 1) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowSprite, color, transparent: true, opacity,
    blending: THREE.AdditiveBlending, depthWrite: false, fog: false,
  }));
  s.scale.set(size, size, 1);
  return s;
}
const moon = new THREE.Mesh(
  new THREE.SphereGeometry(7, 32, 32),
  new THREE.MeshBasicMaterial({ color: 0xfff1c9, fog: false })
);
moon.position.set(38, 56, -230);
const halo = glow(0xffe9b0, 55, 0.45);
halo.position.copy(moon.position);
scene.add(moon, halo);
stars.material.fog = false;
stars.material.size = 3.2;

// Soft light that follows the girl so she never gets lost in the dark
const girlLight = new THREE.PointLight(0xffdcb8, 7, 9, 1.4);
scene.add(girlLight);

// Golden beacon marking the destination
const beacon = new THREE.Group();
const pillar = new THREE.Mesh(
  new THREE.CylinderGeometry(0.5, 1.3, 16, 24, 1, true),
  new THREE.MeshBasicMaterial({
    color: 0xffc65c, transparent: true, opacity: 0.2, side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending, depthWrite: false,
  })
);
pillar.position.y = 6;
const orb = glow(0xffd36b, 4.5);
beacon.add(pillar, orb);
scene.add(beacon);

// Bursts for flower picks and fireworks (one draw call each)
const burstParticles = [];
function spawnBurst(origin, colors, count = 35, speed = 4.5, life = 1.2, size = 0.45) {
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  const vel = [];
  const tint = new THREE.Color();
  for (let i = 0; i < count; i++) {
    origin.toArray(pos, i * 3);
    tint.setHex(colors[i % colors.length]).toArray(col, i * 3);
    vel.push(new THREE.Vector3().randomDirection().multiplyScalar(speed * (0.5 + Math.random() * 0.6)));
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const points = new THREE.Points(geo, new THREE.PointsMaterial({
    size, map: glowSprite, vertexColors: true, transparent: true,
    blending: THREE.AdditiveBlending, depthWrite: false, fog: false,
  }));
  points.frustumCulled = false;
  scene.add(points);
  burstParticles.push({ points, vel, life, maxLife: life });
}

const palettes = [
  [0xffd97d, 0xff6b6b, 0xffffff],
  [0x8be9fd, 0xf1fa8c, 0xffffff],
  [0xffb86c, 0xff5555, 0xffeaa7],
  [0x7dffb0, 0xffd97d, 0xff8fab],
];
const rand = (a) => palettes[Math.floor(Math.random() * a)];
function skyFirework() {
  const at = new THREE.Vector3((Math.random() - 0.5) * 80, 22 + Math.random() * 22, -90 - Math.random() * 40);
  spawnBurst(at, rand(palettes.length), 110, 12, 2.2, 1.8);
}
// Distant fireworks while she walks
setInterval(() => { if (!document.hidden) skyFirework(); }, 2600);

// Aurora ribbons far behind the mountains
const auroraMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  uniforms: { t: { value: 0 } },
  vertexShader: `varying vec2 v; uniform float t;
    void main(){ v = uv; vec3 p = position;
      p.y += sin(uv.x * 14.0 + t * 0.4) * 9.0;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
  fragmentShader: `varying vec2 v; uniform float t;
    void main(){
      float rays = 0.55 + 0.45 * sin(v.x * 90.0 + sin(v.x * 23.0 + t) * 3.0);
      float band = smoothstep(0.0, 0.18, v.y) * pow(1.0 - v.y, 1.6);
      float edge = smoothstep(0.0, 0.2, v.x) * smoothstep(1.0, 0.8, v.x);
      vec3 col = mix(vec3(0.15, 1.0, 0.6), vec3(1.0, 0.35, 0.65), v.y * 1.4);
      gl_FragColor = vec4(col, band * edge * rays * 0.85); }`,
});
const aurora = new THREE.Mesh(new THREE.PlaneGeometry(420, 90, 120, 1), auroraMat);
aurora.position.set(0, 55, -260);
scene.add(aurora);

// Shooting star
const shootGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(14, 6, 0)]);
const shoot = new THREE.Line(shootGeo, new THREE.LineBasicMaterial({
  color: 0xffffff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, fog: false,
}));
scene.add(shoot);
let shootT = 0;

// Glowing trail left behind her
const TRAIL = 160;
const trailPos = new Float32Array(TRAIL * 3).fill(-999);
const trailGeo = new THREE.BufferGeometry();
trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPos, 3));
const trail = new THREE.Points(trailGeo, new THREE.PointsMaterial({
  color: 0xffd98a, size: 0.55, map: glowSprite, transparent: true, opacity: 0.8,
  blending: THREE.AdditiveBlending, depthWrite: false,
}));
trail.frustumCulled = false;
scene.add(trail);
let trailIdx = 0;
let trailWait = 0;

// Flowers stay fully bloomed at all times
const BUD = new THREE.Vector3(1, 1, 1);
const tmpV = new THREE.Vector3();
function updateBloom(dt) {
  let sparks = 0;
  for (const f of flowers) {
    if (!f.base) continue;
    f.obj.getWorldPosition(tmpV);
    if (!f.open && Math.hypot(girlRoot.position.x - tmpV.x, girlRoot.position.z - tmpV.z) < 9) {
      f.open = true;
      if (sparks++ < 1 && Math.random() < 0.25) {
        tmpV.y += 1.2;
        spawnBurst(tmpV, [0xffe6a3, 0xff9fc0], 8, 1.6, 0.9, 0.35);
      }
    }
    if (f.open && f.grow < 1) {
      f.grow = Math.min(1, f.grow + dt * 1.6);
      const k = f.grow - 1;
      const ease = 1 + 2.7 * k * k * k + 1.7 * k * k; // small overshoot
      f.obj.scale.set(
        f.base.x * THREE.MathUtils.lerp(BUD.x, 1, ease),
        f.base.y * THREE.MathUtils.lerp(BUD.y, 1, ease),
        f.base.z * THREE.MathUtils.lerp(BUD.z, 1, ease)
      );
    }
  }
}

// Her name written in the sky with sparks
let skyWords = [];
function writeInSky(text, y, z, x, maxWidth, color, delay) {
  const cv = document.createElement('canvas');
  cv.width = 600; cv.height = 130;
  const g = cv.getContext('2d');
  g.font = '700 100px sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = '#fff';
  g.fillText(text, 300, 68, 580);
  const data = g.getImageData(0, 0, 600, 130).data;
  const used = Math.min(580, g.measureText(text).width);
  const unit = maxWidth / Math.max(used, 300);
  const target = [];
  for (let py = 0; py < 130; py += 5) {
    for (let px = 0; px < 600; px += 5) {
      if (data[(py * 600 + px) * 4 + 3] > 128) target.push(x + (px - 300) * unit, y - (py - 65) * unit, z);
    }
  }
  const pos = new Float32Array(target.length);
  for (let i = 0; i < pos.length; i += 3) pos.set([x, y - 14, z], i);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const points = new THREE.Points(geo, new THREE.PointsMaterial({
    color, size: maxWidth / 30, map: glowSprite, transparent: true,
    blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, fog: false,
  }));
  points.frustumCulled = false;
  points.visible = false;
  scene.add(points);
  skyWords.push({ points, target, wait: delay });
}
function showSkyName(center) {
  const z = center.z - 26;
  const width = Math.min(16, 33.5 * camera.aspect * 0.9);
  writeInSky((herName || 'Soonu ji').toUpperCase(), center.y + 18.5, z, center.x, width, 0xff9fc4, 0.6);
  writeInSky('2027', center.y + 14.3, z, center.x, width * 0.8, 0xffd97d, 2.0);
}
function clearSkyName() {
  skyWords.forEach((w) => { scene.remove(w.points); w.points.geometry.dispose(); w.points.material.dispose(); });
  skyWords = [];
}
function updateSky(dt, elapsed) {
  auroraMat.uniforms.t.value = elapsed;
  shootT -= dt;
  if (shootT < -3) {
    shootT = 0.9;
    shoot.position.set(Math.random() * 90 - 30, 45 + Math.random() * 20, -200);
  }
  shoot.material.opacity = Math.max(0, shootT);
  if (shootT > 0) { shoot.position.x -= 70 * dt; shoot.position.y -= 30 * dt; }
  for (const w of skyWords) {
    w.wait -= dt;
    if (w.wait > 0) continue;
    w.points.visible = true;
    const a = w.points.geometry.attributes.position;
    for (let i = 0; i < a.array.length; i++) a.array[i] += (w.target[i] - a.array[i]) * Math.min(1, dt * 3.2);
    a.needsUpdate = true;
    w.points.material.opacity = 0.8 + Math.sin(elapsed * 5) * 0.2;
  }
}

// Her face: an original anime-style head built on top of the model
function paintFace(closed) {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 512;
  const g = cv.getContext('2d');
  const oval = (x, y, rx, ry, fill) => {
    g.fillStyle = fill; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill();
  };
  const curve = (x0, y0, cx, cy, x1, y1, w, color) => {
    g.strokeStyle = color; g.lineWidth = w; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); g.stroke();
  };
  for (const s of [-1, 1]) {
    const x = 256 + s * 88;
    const blush = g.createRadialGradient(x + s * 18, 352, 0, x + s * 18, 352, 48);
    blush.addColorStop(0, 'rgba(255,110,130,0.6)');
    blush.addColorStop(1, 'rgba(255,110,130,0)');
    g.fillStyle = blush; g.fillRect(x + s * 18 - 50, 302, 100, 100);
    curve(x - 34, 184, x, 170, x + 34, 184, 7, '#a4566e');
    if (closed) {
      curve(x - 46, 270, x, 306, x + 46, 270, 13, '#4a2338');
      continue;
    }
    oval(x, 268, 47, 62, '#ffffff');
    const iris = g.createLinearGradient(0, 220, 0, 325);
    iris.addColorStop(0, '#2b1446');
    iris.addColorStop(0.55, '#7a45c4');
    iris.addColorStop(1, '#ffa8d8');
    oval(x, 274, 37, 53, iris);
    oval(x, 270, 17, 26, '#1d0b30');
    oval(x - 14, 248, 14, 18, '#ffffff');
    oval(x + 16, 302, 8, 8, '#ffffff');
    curve(x - 54, 238, x, 180, x + 54, 238, 15, '#3d1a30');
    curve(x + s * 50, 232, x + s * 62, 224, x + s * 68, 212, 9, '#3d1a30');
  }
  curve(250, 340, 256, 346, 262, 340, 5, '#e39a92');
  curve(230, 374, 256, 404, 282, 374, 9, '#c24a63');
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function buildHead(root) {
  root.children.forEach((c) => {
    if (/Head|Blush|Brow|Eye|Iris|Pupil|Lash|Nose|Smile|Hair/.test(c.name)) c.visible = false;
  });
  const flat = (color) => new THREE.MeshBasicMaterial({ color, toneMapped: false, side: THREE.DoubleSide });
  const skin = flat(0xffdfce);
  const hair = flat(0xe68fb2);
  const hairLight = flat(0xf7b3cc);
  const head = new THREE.Group();
  head.position.set(0, 1.6, 0);
  const R = 0.23;
  const add = (geo, mat, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    head.add(m);
    return m;
  };
  add(new THREE.SphereGeometry(R, 40, 32), skin);

  const open = paintFace(false);
  const shut = paintFace(true);
  const faceMat = new THREE.MeshBasicMaterial({ map: open, transparent: true, toneMapped: false, depthWrite: false });
  add(new THREE.SphereGeometry(R * 1.004, 40, 32, Math.PI * 1.5 - 1.05, 2.1, 0.62, 1.9), faceMat);

  // hair: top cap, back, bangs, long locks
  add(new THREE.SphereGeometry(R * 1.09, 40, 20, 0, Math.PI * 2, 0, 0.82), hair);
  add(new THREE.SphereGeometry(R * 1.1, 40, 24, -0.45, Math.PI + 0.9, 0.55, 1.75), hair);
  const tip = new THREE.ConeGeometry(0.056, 0.13, 12);
  [-0.82, -0.5, -0.17, 0.17, 0.5, 0.82].forEach((a, i) => {
    const b = add(tip, i % 2 ? hairLight : hair,
      Math.sin(a) * R * 0.83, R * 0.58 - Math.abs(a) * 0.015, -Math.cos(a) * R * 0.86);
    b.rotation.order = 'YXZ';
    b.rotation.set(Math.PI - 0.55, -a, 0);
    b.scale.z = 0.4;
  });
  const lock = (points, radius, mat) => {
    const path = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
    add(new THREE.TubeGeometry(path, 24, radius, 10), mat);
    add(new THREE.SphereGeometry(radius, 10, 8), mat, ...points[points.length - 1]);
  };
  for (const s of [-1, 1]) {
    lock([[s * 0.19, 0.1, -0.1], [s * 0.245, -0.1, -0.09], [s * 0.21, -0.27, -0.11], [s * 0.26, -0.42, -0.08]], 0.036, hair);
    lock([[s * 0.19, 0.05, 0.05], [s * 0.26, -0.2, 0.08], [s * 0.21, -0.42, 0.1], [s * 0.27, -0.62, 0.07]], 0.065, hairLight);
  }
  [-0.11, 0, 0.11].forEach((x, i) =>
    lock([[x, 0, 0.19], [x * 1.3, -0.25, 0.2], [x * 0.9, -0.48, 0.18], [x * 1.4, -0.68, 0.17]], 0.085, i === 1 ? hair : hairLight));

  // flower clip
  const clip = new THREE.Group();
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const petal = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 10), flat(0xffffff));
    petal.position.set(Math.cos(a) * 0.033, Math.sin(a) * 0.033, 0);
    petal.scale.z = 0.4;
    clip.add(petal);
  }
  const middle = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), flat(0xffc94d));
  middle.position.z = -0.012;
  clip.add(middle);
  clip.position.set(0.17, 0.15, -0.14);
  clip.rotation.y = -0.7;
  head.add(clip);

  root.add(head);
  setInterval(() => {
    faceMat.map = shut;
    setTimeout(() => { faceMat.map = open; }, 140);
  }, 3200);
}

// Camera starts in front of her face, then swings around behind
let introSwing = 1;
function placeIntroCamera(dt) {
  const intro = !document.getElementById('intro').classList.contains('hidden');
  if (!intro) introSwing = Math.max(0, introSwing - dt * 0.55);
  if (!introSwing) return false;
  const k = introSwing * introSwing * (3 - 2 * introSwing);
  const a = Math.PI * k;
  const dist = THREE.MathUtils.lerp(7.4, 2.3, k);
  const p = girlRoot.position;
  camera.position.set(p.x + Math.sin(a) * dist, p.y + THREE.MathUtils.lerp(3.25, 1.9, k), p.z + Math.cos(a) * dist);
  camera.lookAt(p.x, p.y + THREE.MathUtils.lerp(3.0, 1.15, k), p.z - 1.2 * (1 - k));
  girlLight.position.z = p.z - 2;
  return true;
}

// Countdown to midnight, then a big show
const midnight = new Date(2027, 0, 1).getTime();
const countdownEl = document.getElementById('countdown');
let wasBefore = Date.now() < midnight;
function tickCountdown() {
  const left = Math.floor((midnight - Date.now()) / 1000);
  if (left > 0) {
    const two = (n) => String(n).padStart(2, '0');
    const days = Math.floor(left / 86400);
    countdownEl.textContent = `2027 in ${days ? days + 'd ' : ''}${two(Math.floor(left / 3600) % 24)}:${two(Math.floor(left / 60) % 60)}:${two(left % 60)}`;
  } else {
    countdownEl.textContent = '🎆 Welcome to 2027 🎆';
    if (wasBefore) {
      wasBefore = false;
      for (let i = 0; i < 24; i++) setTimeout(skyFirework, i * 250);
    }
  }
}
setInterval(tickCountdown, 500);
tickCountdown();

document.getElementById('btn-start').addEventListener('click', () => {
  document.getElementById('intro').classList.add('hidden');
  document.getElementById('btn-sound').click(); // music starts on her tap
  if (!wishSubmitted) openWishModal(true);
});

// =========================================================
// LOAD BLENDER GLB SCENE
// =========================================================
const loadingScreen = document.getElementById('loading-screen');
const progressBar = document.getElementById('progress-bar');
const loadingStatus = document.getElementById('loading-status');

let terrainMesh = null;
let pathsMesh = null;
let girlRoot = null;
let boyRoot = null;
let celebrationArrow = null;

const girlLimbs = {};
const boyLimbs = {};
const flowers = [];
const butterflies = [];
let pickedFlowerTemplate = null;
let heldFlowerMesh = null;

// Initial positions saved for Replay
let girlStartPos = new THREE.Vector3(0, 0, 83.5);
let boyStartPos = new THREE.Vector3(2.4, 0, 67.0);

const raycaster = new THREE.Raycaster();
const downVec = new THREE.Vector3(0, -1, 0);
function getGroundY(x, z) {
  const targets = [];
  if (terrainMesh) targets.push(terrainMesh);
  if (pathsMesh) targets.push(pathsMesh);
  if (targets.length === 0) return 0;
  raycaster.set(new THREE.Vector3(x, 200, z), downVec);
  const hits = raycaster.intersectObjects(targets, true);
  return hits.length > 0 ? hits[0].point.y : 0;
}

const loader = new GLTFLoader();
loader.load(
  'garden.glb',
  (gltf) => {
    scene.add(gltf.scene);

    gltf.scene.traverse((obj) => {
      if (obj.name === 'Green_Terrain_Mountains') terrainMesh = obj;
      else if (obj.name === 'Garden_Paths') pathsMesh = obj;
      else if (obj.name === 'Girl_Root') girlRoot = obj;
      else if (obj.name === 'Boy_Root') boyRoot = obj;
      else if (obj.name === 'Celebration_Arrow') celebrationArrow = obj;
      else if (obj.name.startsWith('Tulip_') || obj.name.startsWith('CloseupTulip_')) {
        flowers.push({ obj, picked: false });
        if (!pickedFlowerTemplate && obj.name.includes('Tulip_MagentaPink')) {
          pickedFlowerTemplate = obj;
        }
      } else if (obj.name.startsWith('Butterfly_')) {
        butterflies.push({
          obj,
          basePos: obj.position.clone(),
          baseRotY: obj.rotation.y,
          phase: Math.random() * Math.PI * 2,
          speed: 1.5 + Math.random() * 1.5,
        });
      }

      // Scale down Blender-exported lights so Three.js doesn't overexpose
      if (obj.isLight) {
        if (obj.isDirectionalLight) {
          obj.intensity = 0.55;
        } else if (obj.isPointLight) {
          obj.intensity = 10.0;
          obj.distance = 22;
          obj.decay = 1.6;
        }
      }

      // Restore vibrant colors for Blender procedural materials (glTF skips ShaderNodeValToRGB)
      if (obj.isMesh && obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => {
          if (!m.name) return;
          if (m.name.includes('Lush_Green_Terrain')) {
            m.color.setHex(0x285e2a);
            m.roughness = 0.92;
          } else if (m.name.includes('Tulip_MagentaPink')) {
            m.color.setHex(0xe83888);
          } else if (m.name.includes('Tulip_CrimsonRed')) {
            m.color.setHex(0xd62436);
          } else if (m.name.includes('Tulip_GoldYellow')) {
            m.color.setHex(0xf5bc1c);
          } else if (m.name.includes('Tulip_PeachOrange')) {
            m.color.setHex(0xf57a4a);
          } else if (m.name.includes('Boundary_Wall')) {
            m.color.setHex(0x9a948c);
          } else if (m.name.includes('Bulb') || m.name.includes('Lantern_Glow') || m.name.includes('Celebration_Arrow')) {
            m.emissiveIntensity = 1.8;
          }
        });
      }
    });

    // Collect limb references for realistic walking & hand-holding
    if (girlRoot) {
      girlStartPos.copy(girlRoot.position);
      girlRoot.traverse((c) => {
        if (['Girl_Leg_L', 'Girl_Leg_R', 'Girl_Arm_L', 'Girl_Arm_R', 'Girl_Arm_L_Hand', 'Girl_Arm_R_Hand', 'Girl_Head'].includes(c.name)) {
          girlLimbs[c.name] = c;
        }
      });
    }
    if (boyRoot) {
      boyRoot.visible = false; // Solo girl experience as requested
    }

    // Move Celebration Arrow much closer inside the gate along the main path!
    if (celebrationArrow) {
      const ax = Math.sin(-42 * 0.08) * 3.0;
      const az = 42.0;
      celebrationArrow.position.set(ax, getGroundY(ax, az) + 2.6, az);
    }

    // Add warm path lights for real atmospheric glow in Three.js
    const gateLight = new THREE.PointLight(0xffc978, 12, 26, 1.5);
    gateLight.position.set(0, getGroundY(0, 75) + 7.5, 75);
    scene.add(gateLight);

    const arrowLight = new THREE.PointLight(0xffd25a, 14, 24, 1.5);
    if (celebrationArrow) {
      arrowLight.position.copy(celebrationArrow.position);
    } else {
      arrowLight.position.set(0.65, 3.5, 42);
    }
    scene.add(arrowLight);

    scene.updateMatrixWorld(true);
    flowers.forEach((f) => {
      f.base = f.obj.scale.clone();
      f.grow = 1;
      f.open = true;
    });

    if (girlRoot) buildHead(girlRoot);

    // The beacon replaces the flat arrow from the model
    beacon.position.set(0.65, getGroundY(0.65, 42) + 2, 42);
    if (celebrationArrow) {
      beacon.position.copy(celebrationArrow.position);
      celebrationArrow.visible = false;
    }

    // Hide loading screen & show HUD
    progressBar.style.width = '100%';
    loadingStatus.textContent = 'Ready! Welcome to your garden 🌷';
    setTimeout(() => {
      loadingScreen.style.opacity = '0';
      setTimeout(() => loadingScreen.classList.add('hidden'), 550);
      document.getElementById('intro').classList.remove('hidden');
      countdownEl.classList.remove('hidden');
      document.getElementById('hud').classList.remove('hidden');
      document.getElementById('controls-hint').classList.remove('hidden');
      if ('ontouchstart' in window || window.innerWidth < 900) {
        document.getElementById('joystick-zone').classList.remove('hidden');
      }
    }, 350);
  },
  (xhr) => {
    if (xhr.total > 0) {
      const pct = Math.min(95, Math.round((xhr.loaded / xhr.total) * 100));
      progressBar.style.width = `${pct}%`;
      loadingStatus.textContent = `Loading 3D Garden... ${pct}%`;
    }
  },
  (err) => {
    console.error('GLB load error:', err);
    loadingStatus.textContent = 'Could not load garden.glb. Run via local server!';
  }
);

// =========================================================
// GAMEPLAY STATE & INPUTS
// =========================================================
const keys = {};
let joyVec = { x: 0, y: 0 };
let camYaw = 0;       // 0 = looking from behind girl (+Z toward -Z)
let camPitch = 0.2;
let isDragging = false;
let lastMouse = { x: 0, y: 0 };

let holdingHands = false;
let finaleTriggered = false;
let pickedCount = 0;
let pickAnimTimer = 0;
let nearestFlower = null;

window.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || !wishModal.classList.contains('hidden')) return;
  const k = e.key.toLowerCase();
  keys[k] = true;
  if (k === 'e' && nearestFlower && !finaleTriggered) pickNearestFlower();
});
window.addEventListener('keyup', (e) => {
  keys[e.key.toLowerCase()] = false;
});

// Mouse / Touch drag to orbit camera around the girl (isolated by pointerId for smooth multi-touch)
let dragPointerId = null;
renderer.domElement.addEventListener('pointerdown', (e) => {
  if (dragPointerId !== null) return;
  dragPointerId = e.pointerId;
  isDragging = true;
  lastMouse = { x: e.clientX, y: e.clientY };
});
window.addEventListener('pointermove', (e) => {
  if (!isDragging || e.pointerId !== dragPointerId || finaleTriggered) return;
  const dx = e.clientX - lastMouse.x;
  const dy = e.clientY - lastMouse.y;
  lastMouse = { x: e.clientX, y: e.clientY };
  camYaw -= dx * 0.0055;
  camPitch = Math.max(0.08, Math.min(0.75, camPitch + dy * 0.004));
});
const endDrag = (e) => {
  if (e.pointerId !== dragPointerId) return;
  isDragging = false;
  dragPointerId = null;
};
window.addEventListener('pointerup', endDrag);
window.addEventListener('pointercancel', endDrag);

// Mobile / On-screen Joystick (isolated by pointerId)
const joyBase = document.getElementById('joystick-base');
const joyKnob = document.getElementById('joystick-knob');
let joyPointerId = null;

function updateJoystick(clientX, clientY) {
  const rect = joyBase.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  let dx = clientX - cx;
  let dy = clientY - cy;
  const maxR = 40;
  const dist = Math.hypot(dx, dy);
  if (dist > maxR) {
    dx = (dx / dist) * maxR;
    dy = (dy / dist) * maxR;
  }
  joyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
  joyVec.x = dx / maxR;
  joyVec.y = dy / maxR;
}

joyBase.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  e.stopPropagation();
  if (joyPointerId !== null) return;
  joyPointerId = e.pointerId;
  joyBase.setPointerCapture(e.pointerId);
  updateJoystick(e.clientX, e.clientY);
});
joyBase.addEventListener('pointermove', (e) => {
  if (e.pointerId !== joyPointerId) return;
  e.preventDefault();
  updateJoystick(e.clientX, e.clientY);
});
const resetJoy = (e) => {
  if (e && e.pointerId !== joyPointerId) return;
  joyPointerId = null;
  joyKnob.style.transform = 'translate(0px, 0px)';
  joyVec = { x: 0, y: 0 };
};
joyBase.addEventListener('pointerup', resetJoy);
joyBase.addEventListener('pointercancel', resetJoy);

// UI Elements
const missionText = document.getElementById('mission-text');
const btnPickFlower = document.getElementById('btn-pick-flower');
const pickedCountEl = document.getElementById('picked-count');
const finaleOverlay = document.getElementById('finale-overlay');

btnPickFlower.addEventListener('click', pickNearestFlower);

function pickNearestFlower() {
  if (!nearestFlower || !girlRoot) return;
  const f = nearestFlower;
  f.picked = true;
  f.obj.visible = false;
  pickedCount++;
  pickedCountEl.textContent = pickedCount;
  pickAnimTimer = 0.55;

  // Sparkle burst at flower position
  const worldPos = new THREE.Vector3();
  f.obj.getWorldPosition(worldPos);
  worldPos.y += 1.0;
  spawnBurst(worldPos, [0xff6b9d, 0xffd97d, 0xff9f68], 26, 3.6, 0.9);

  // Put a cute single tulip in Girl's LEFT hand (so right hand stays free to hold Boy's hand!)
  if (!heldFlowerMesh && girlLimbs['Girl_Arm_L_Hand']) {
    const src = pickedFlowerTemplate || f.obj;
    heldFlowerMesh = src.clone();
    heldFlowerMesh.visible = true;
    heldFlowerMesh.scale.set(0.28, 0.28, 0.28);
    heldFlowerMesh.position.set(0, -0.05, -0.06);
    heldFlowerMesh.rotation.set(Math.PI * 0.35, 0, 0);
    girlLimbs['Girl_Arm_L_Hand'].add(heldFlowerMesh);
  }
  nearestFlower = null;
  btnPickFlower.classList.add('hidden');
}

// Sky lanterns & firework loop state for Grand Finale
const skyLanterns = [];
let fireworkInterval = null;

function spawnSkyLanterns() {
  if (skyLanterns.length > 0) return;
  const geo = new THREE.CylinderGeometry(0.32, 0.22, 0.52, 8);
  const mat = new THREE.MeshBasicMaterial({ color: 0xffb84d, transparent: true, opacity: 0.92 });
  for (let i = 0; i < 28; i++) {
    const m = new THREE.Mesh(geo, mat);
    const gx = (Math.random() - 0.5) * 60;
    const gz = 10 + (Math.random() - 0.5) * 55;
    m.position.set(gx, getGroundY(gx, gz) + 1.5 + Math.random() * 4, gz);
    scene.add(m);
    skyLanterns.push({
      mesh: m,
      speedY: 1.4 + Math.random() * 1.4,
      swayPhase: Math.random() * Math.PI * 2,
      baseX: gx,
    });
  }
}

function clearSkyLanterns() {
  skyLanterns.forEach((l) => scene.remove(l.mesh));
  skyLanterns.length = 0;
}

function triggerFinale() {
  if (finaleTriggered) return;
  finaleTriggered = true;
  beacon.visible = false;
  countdownEl.classList.add('hidden');
  btnPickFlower.classList.add('hidden');
  document.getElementById('controls-hint').classList.add('hidden');
  document.getElementById('joystick-zone').classList.add('hidden');
  missionText.textContent = 'Happy New Year 2027! 🎆❤️';

  spawnSkyLanterns();
  showSkyName(girlRoot ? girlRoot.position : new THREE.Vector3(0, 0, 42));
  document.getElementById('hud').classList.add('hidden');

  // Grand multi-wave fireworks in the starry sky!
  const center = girlRoot ? girlRoot.position.clone() : new THREE.Vector3(0, 1, 42);
  const fireOnce = (idx) => {
    const ox = center.x + (Math.random() - 0.5) * 26;
    const oy = center.y + 8 + Math.random() * 8;
    const oz = center.z - 22 - Math.random() * 16;
    spawnBurst(new THREE.Vector3(ox, oy, oz), palettes[idx % palettes.length], 90, 8.5, 2.1, 0.9);
  };

  fireOnce(0);
  setTimeout(() => fireOnce(1), 350);
  setTimeout(() => fireOnce(2), 700);

  let wave = 3;
  fireworkInterval = setInterval(() => {
    if (!finaleTriggered) return;
    fireOnce(wave++);
  }, 900);

  setTimeout(() => {
    finaleOverlay.classList.remove('hidden');
  }, 1050);
}

// Replay & Secret 2027 Letter Modals
document.getElementById('btn-replay').addEventListener('click', () => {
  finaleOverlay.classList.add('hidden');
  finaleTriggered = false;
  if (fireworkInterval) {
    clearInterval(fireworkInterval);
    fireworkInterval = null;
  }
  clearSkyLanterns();
  clearSkyName();
  document.getElementById('hud').classList.remove('hidden');
  flowers.forEach((f) => { if (f.base) { f.grow = 1; f.open = true; f.obj.scale.copy(f.base); } });
  beacon.visible = true;
  countdownEl.classList.remove('hidden');
  if (girlRoot) {
    girlRoot.position.copy(girlStartPos);
    girlRoot.rotation.set(0, 0, 0);
  }
  missionText.textContent = 'Walk to the golden light ✨';
  document.getElementById('controls-hint').classList.remove('hidden');
  if ('ontouchstart' in window || window.innerWidth < 900) {
    document.getElementById('joystick-zone').classList.remove('hidden');
  }
});

const letterModal = document.getElementById('letter-modal');
document.getElementById('btn-open-secret').addEventListener('click', () => letterModal.classList.remove('hidden'));
document.getElementById('close-letter').addEventListener('click', () => letterModal.classList.add('hidden'));

const btnSayThanks = document.getElementById('btn-say-thanks');
const thanksHint = document.getElementById('thanks-hint');
btnSayThanks.addEventListener('click', async () => {
  const user = (CONFIG.instagramUsername || '').replace(/^@/, '').trim();
  const msg = CONFIG.thanksMessage;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    try { await navigator.clipboard.writeText(msg); } catch (_) {}
  }
  const url = `https://ig.me/m/${encodeURIComponent(user)}?text=${encodeURIComponent(msg)}`;
  window.open(url, '_blank', 'noopener');
  thanksHint.textContent = 'Message copied! Just paste & hit send on Instagram 💌';
  thanksHint.className = 'modal-hint-small success';
});

// =========================================================
// MAKE A 2027 WISH (3D Wishing Star + Delivery to Niraj)
// =========================================================
const wishModal = document.getElementById('wish-modal');
const wishCard = wishModal.querySelector('.wish-card');
const wishColorInput = document.getElementById('wish-color');
const wishFoodInput = document.getElementById('wish-food');
const wishAgeInput = document.getElementById('wish-age');
const wishInput = document.getElementById('wish-input');
const wishStatus = document.getElementById('wish-status');
const btnSendWish = document.getElementById('btn-send-wish');
const btnCloseWish = document.getElementById('close-wish');
const wishingStars = [];
let wishSubmitted = false;

function openWishModal(mandatory = false) {
  wishStatus.classList.add('hidden');
  if (mandatory) {
    btnCloseWish.classList.add('hidden');
  } else {
    btnCloseWish.classList.remove('hidden');
  }
  wishModal.classList.remove('hidden');
  setTimeout(() => wishColorInput.focus(), 50);
}

document.getElementById('btn-wish').addEventListener('click', () => openWishModal(!wishSubmitted));
btnCloseWish.addEventListener('click', () => {
  if (wishSubmitted) wishModal.classList.add('hidden');
});

function showWishRequest(msg, focusEl) {
  wishStatus.textContent = msg;
  wishStatus.className = 'modal-hint-small error';
  wishCard.classList.remove('shake');
  void wishCard.offsetWidth;
  wishCard.classList.add('shake');
  if (focusEl) focusEl.focus();
}

wishModal.addEventListener('click', (e) => {
  if (e.target === wishModal && !wishSubmitted) {
    showWishRequest('Ek chhoti si request hai — pehle ye 4 baatein bata dijiye, fir hi garden khulega 🌷✨');
  }
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !wishModal.classList.contains('hidden') && !wishSubmitted) {
    e.preventDefault();
    showWishRequest('Please pehle ye chhoti si details bhar dijiye na, tabhi aage badh payengi 🌠');
  }
});

function launchWishingStar() {
  const start = girlRoot
    ? girlRoot.position.clone().add(new THREE.Vector3(0, 2.6, 0))
    : new THREE.Vector3(0, 3, 0);
  const spriteMat = new THREE.SpriteMaterial({
    map: glowSprite,
    color: 0xffdf7a,
    transparent: true,
    opacity: 1,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const star = new THREE.Sprite(spriteMat);
  star.position.copy(start);
  star.scale.set(2.2, 2.2, 1);
  scene.add(star);

  const angle = Math.random() * Math.PI * 2;
  wishingStars.push({
    sprite: star,
    vel: new THREE.Vector3(Math.sin(angle) * 4, 14, Math.cos(angle) * 4 - 8),
    age: 0,
    settled: false,
  });
}

async function deliverWish({ color, food, age, wish }) {
  const sender = herName || 'Soonu ji';
  if (CONFIG.web3formsKey) {
    const res = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        access_key: CONFIG.web3formsKey,
        subject: `New 2027 Wish & Answers from ${sender}`,
        from_name: sender,
        favourite_colour: color,
        favourite_food: food,
        age,
        wish,
      }),
    });
    if (!res.ok) throw new Error('Web3Forms failed');
    return true;
  }
  if (CONFIG.wishEndpoint) {
    const isDiscord = CONFIG.wishEndpoint.includes('discord.com/api/webhooks');
    const payload = isDiscord
      ? { content: `🌠 **New 2027 Wish from ${sender}:**\n• **Favourite Colour:** ${color}\n• **Favourite Food:** ${food}\n• **Age:** ${age}\n• **Wish:** ${wish}` }
      : { name: sender, favourite_colour: color, favourite_food: food, age, wish };
    const res = await fetch(CONFIG.wishEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('Wish endpoint failed');
    return true;
  }
  console.log('Wish captured locally:', { color, age, wish });
  return false;
}

btnSendWish.addEventListener('click', async () => {
  const color = wishColorInput.value.trim();
  const food = wishFoodInput.value.trim();
  const ageStr = wishAgeInput.value.trim();
  const age = Number(ageStr);
  const wish = wishInput.value.trim();

  if (!color) {
    showWishRequest('Arre, apna favourite colour toh bata dijiye na 🎨✨', wishColorInput);
    return;
  }
  if (!food) {
    showWishRequest('Ek chhoti si request — apna favourite food bhi bata dijiye 🍕💛', wishFoodInput);
    return;
  }
  if (!ageStr || Number.isNaN(age) || age < 1 || age > 120) {
    showWishRequest('Bas apni age aur likh dijiye na, fir garden aapka hai 🎂🌷', wishAgeInput);
    return;
  }
  if (!wish) {
    showWishRequest('Apni ek 2027 wish likh kar bhej dijiye na, please 🌠✨', wishInput);
    return;
  }

  btnSendWish.disabled = true;
  btnSendWish.textContent = 'Sending... ✨';
  try {
    await deliverWish({ color, food, age: ageStr, wish });
    wishSubmitted = true;
    launchWishingStar();
    wishInput.value = '';
    wishStatus.textContent = 'Saved! Welcome to your 2027 garden 🌠';
    wishStatus.className = 'modal-hint-small success';
    setTimeout(() => {
      wishModal.classList.add('hidden');
      btnSendWish.disabled = false;
      btnSendWish.textContent = 'Submit & Enter Garden ✨';
    }, 1000);
  } catch (err) {
    wishStatus.textContent = 'Could not send right now, please try again.';
    wishStatus.className = 'modal-hint-small error';
    btnSendWish.disabled = false;
    btnSendWish.textContent = 'Submit & Enter Garden ✨';
  }
});

// =========================================================
// BACKGROUND MUSIC (music.mp3, 0:42 to 1:55 loop with Fade In/Out)
// =========================================================
const bgMusic = new Audio('./music.mp3');
bgMusic.preload = 'auto';
const MUSIC_TARGET_VOL = 0.06;
const MUSIC_START_SEC = 42;
const MUSIC_END_SEC = 115; // 1 minute 55 seconds
const MUSIC_FADE_SEC = 2.0; // smooth 2s fade-in & fade-out
bgMusic.volume = 0;
let musicPlaying = false;

bgMusic.addEventListener('loadedmetadata', () => {
  if (bgMusic.currentTime < MUSIC_START_SEC || bgMusic.currentTime >= MUSIC_END_SEC) {
    bgMusic.currentTime = MUSIC_START_SEC;
  }
});

function updateMusicEnvelope() {
  if (!musicPlaying || bgMusic.paused) return;
  const t = bgMusic.currentTime;
  if (t >= MUSIC_END_SEC) {
    bgMusic.currentTime = MUSIC_START_SEC;
    bgMusic.volume = 0;
    return;
  }
  const fadeIn = Math.min(1, Math.max(0, (t - MUSIC_START_SEC) / MUSIC_FADE_SEC));
  const fadeOut = Math.min(1, Math.max(0, (MUSIC_END_SEC - t) / MUSIC_FADE_SEC));
  bgMusic.volume = MUSIC_TARGET_VOL * Math.min(fadeIn, fadeOut);
}

bgMusic.addEventListener('timeupdate', updateMusicEnvelope);

document.getElementById('btn-sound').addEventListener('click', (e) => {
  musicPlaying = !musicPlaying;
  e.target.textContent = musicPlaying ? '🔊' : '🎵';
  if (musicPlaying) {
    if (bgMusic.currentTime < MUSIC_START_SEC || bgMusic.currentTime >= MUSIC_END_SEC) {
      bgMusic.currentTime = MUSIC_START_SEC;
    }
    bgMusic.volume = 0;
    bgMusic.play().catch((err) => console.log('Audio play blocked:', err));
  } else {
    bgMusic.pause();
  }
});

// =========================================================
// ANIMATION LOOP (Walking, Hand-holding, Butterflies, Finale)
// =========================================================
const clock = new THREE.Clock();
let walkPhase = 0;
let isWalking = false;

function lerpAngle(a, b, t) {
  let diff = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return a + diff * t;
}

function animateLimbs(limbs, isMoving, phase, isGirl, isHoldingRight, isHoldingLeft, pickTimer) {
  const legL = limbs[isGirl ? 'Girl_Leg_L' : 'Boy_Leg_L'];
  const legR = limbs[isGirl ? 'Girl_Leg_R' : 'Boy_Leg_R'];
  const armL = limbs[isGirl ? 'Girl_Arm_L' : 'Boy_Arm_L'];
  const armR = limbs[isGirl ? 'Girl_Arm_R' : 'Boy_Arm_R'];

  const swing = isMoving ? Math.sin(phase) * 0.55 : 0;
  if (legL) legL.rotation.x = THREE.MathUtils.lerp(legL.rotation.x, swing, 0.22);
  if (legR) legR.rotation.x = THREE.MathUtils.lerp(legR.rotation.x, -swing, 0.22);

  // Left arm
  if (armL) {
    if (pickTimer > 0 && isGirl) {
      armL.rotation.x = THREE.MathUtils.lerp(armL.rotation.x, 1.15, 0.35);
      armL.rotation.z = THREE.MathUtils.lerp(armL.rotation.z, -0.15, 0.35);
    } else if (isHoldingLeft) {
      // Boy's left arm reaches toward Girl's right hand
      armL.rotation.x = THREE.MathUtils.lerp(armL.rotation.x, 0.32 + swing * 0.12, 0.2);
      armL.rotation.z = THREE.MathUtils.lerp(armL.rotation.z, -0.45, 0.2);
    } else {
      const restZ = isGirl ? 0.21 : 0.17;
      const holdLift = (isGirl && heldFlowerMesh) ? 0.42 : 0;
      armL.rotation.x = THREE.MathUtils.lerp(armL.rotation.x, -swing * 0.75 + holdLift, 0.2);
      armL.rotation.z = THREE.MathUtils.lerp(armL.rotation.z, restZ, 0.2);
    }
  }

  // Right arm
  if (armR) {
    if (isHoldingRight) {
      // Girl's right arm reaches toward Boy's left hand
      armR.rotation.x = THREE.MathUtils.lerp(armR.rotation.x, 0.32 + swing * 0.12, 0.2);
      armR.rotation.z = THREE.MathUtils.lerp(armR.rotation.z, 0.45, 0.2);
    } else {
      const restZ = isGirl ? -0.21 : -0.17;
      armR.rotation.x = THREE.MathUtils.lerp(armR.rotation.x, swing * 0.75, 0.2);
      armR.rotation.z = THREE.MathUtils.lerp(armR.rotation.z, restZ, 0.2);
    }
  }
}

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.getElapsedTime();

  // Gentle twinkling stars & drifting fireflies
  stars.rotation.y = elapsed * 0.004;
  const fPos = fireflyGeo.attributes.position.array;
  for (let i = 0; i < fireflyCount; i++) {
    const b = fireflyBase[i];
    fPos[i * 3] = b.x + Math.sin(elapsed * b.speed + b.phase) * 0.8;
    fPos[i * 3 + 1] = b.y + Math.sin(elapsed * b.speed * 1.3 + b.phase) * 0.45;
    fPos[i * 3 + 2] = b.z + Math.cos(elapsed * b.speed + b.phase) * 0.8;
  }
  fireflyGeo.attributes.position.needsUpdate = true;

  // Animated butterflies fluttering
  for (let i = 0; i < butterflies.length; i++) {
    const bf = butterflies[i];
    bf.obj.position.y = bf.basePos.y + Math.sin(elapsed * bf.speed + bf.phase) * 0.45;
    bf.obj.position.x = bf.basePos.x + Math.sin(elapsed * 0.7 + bf.phase) * 0.9;
    bf.obj.position.z = bf.basePos.z + Math.cos(elapsed * 0.6 + bf.phase) * 0.9;
    bf.obj.rotation.y = bf.baseRotY + Math.sin(elapsed * 0.8 + bf.phase) * 0.5;
    const flap = 0.75 + Math.abs(Math.sin(elapsed * 9.0 + bf.phase)) * 0.55;
    bf.obj.scale.x = flap;
  }

  updateSky(dt, elapsed);
  if (girlRoot) {
    updateBloom(dt);
    trailWait -= dt;
    if (isWalking && trailWait <= 0) {
      trailWait = 0.08;
      trailPos.set([
        girlRoot.position.x + (Math.random() - 0.5) * 0.7,
        girlRoot.position.y + 0.15 + Math.random() * 0.3,
        girlRoot.position.z + (Math.random() - 0.5) * 0.7,
      ], trailIdx * 3);
      trailIdx = (trailIdx + 1) % TRAIL;
      trailGeo.attributes.position.needsUpdate = true;
    }
  }

  // Pulsing beacon and the girl's light
  orb.scale.setScalar(4.5 + Math.sin(elapsed * 3) * 0.7);
  pillar.material.opacity = 0.18 + Math.sin(elapsed * 2) * 0.05;
  if (girlRoot) girlLight.position.set(girlRoot.position.x, girlRoot.position.y + 3, girlRoot.position.z + 2);

  // Rising golden sky lanterns during finale
  for (let i = 0; i < skyLanterns.length; i++) {
    const l = skyLanterns[i];
    l.mesh.position.y += l.speedY * dt;
    l.mesh.position.x = l.baseX + Math.sin(elapsed * 0.9 + l.swayPhase) * 1.2;
    if (l.mesh.position.y > 42) {
      l.mesh.position.y = 2.0;
    }
  }

  // Update burst particles
  for (let i = burstParticles.length - 1; i >= 0; i--) {
    const p = burstParticles[i];
    p.life -= dt;
    const a = p.points.geometry.attributes.position;
    p.vel.forEach((v, k) => {
      v.y -= 3.2 * dt;
      v.multiplyScalar(1 - 0.6 * dt);
      a.array[k * 3] += v.x * dt;
      a.array[k * 3 + 1] += v.y * dt;
      a.array[k * 3 + 2] += v.z * dt;
    });
    a.needsUpdate = true;
    p.points.material.opacity = Math.max(0, p.life / p.maxLife);
    if (p.life <= 0) {
      scene.remove(p.points);
      p.points.geometry.dispose();
      p.points.material.dispose();
      burstParticles.splice(i, 1);
    }
  }

  // Girl & Boy movement
  let isMoving = false;
  if (girlRoot && !finaleTriggered) {
    let moveX = 0;
    let moveZ = 0;
    if (keys['w'] || keys['arrowup']) moveZ -= 1;
    if (keys['s'] || keys['arrowdown']) moveZ += 1;
    if (keys['a'] || keys['arrowleft']) moveX -= 1;
    if (keys['d'] || keys['arrowright']) moveX += 1;

    if (Math.abs(joyVec.x) > 0.1 || Math.abs(joyVec.y) > 0.1) {
      moveX += joyVec.x;
      moveZ += joyVec.y;
    }

    const inputLen = Math.hypot(moveX, moveZ);
    if (inputLen > 0.08 && !introSwing && document.getElementById('intro').classList.contains('hidden')) {
      isMoving = true;
      const nx = moveX / inputLen;
      const nz = moveZ / inputLen;

      // Rotate input by camera yaw
      const sinY = Math.sin(camYaw);
      const cosY = Math.cos(camYaw);
      const worldDX = nx * cosY + nz * sinY;
      const worldDZ = -nx * sinY + nz * cosY;

      const nextX = girlRoot.position.x + worldDX * CONFIG.walkSpeed * dt;
      const nextZ = girlRoot.position.z + worldDZ * CONFIG.walkSpeed * dt;

      // Keep inside square boundary (allow passing through front gate |x| < 4.2)
      const clampedX = Math.max(-72.5, Math.min(72.5, nextX));
      let clampedZ = Math.max(-72.5, Math.min(90.0, nextZ));
      if (Math.abs(clampedX) >= 4.2 && girlRoot.position.z > 75.5 && clampedZ <= 75.5) {
        clampedZ = 75.6;
      }

      girlRoot.position.x = clampedX;
      girlRoot.position.z = clampedZ;

      const targetYaw = Math.atan2(-worldDX, -worldDZ);
      girlRoot.rotation.y = lerpAngle(girlRoot.rotation.y, targetYaw, Math.min(1, CONFIG.turnSpeed * dt));
    }

    isWalking = isMoving;

    // Stick Girl to terrain/path height + gentle walking bob
    const baseY = getGroundY(girlRoot.position.x, girlRoot.position.z) + 0.05;
    if (isMoving) walkPhase += dt * 9.5;
    const bob = isMoving ? Math.abs(Math.sin(walkPhase)) * 0.06 : 0;
    girlRoot.position.y = THREE.MathUtils.lerp(girlRoot.position.y, baseY + bob, 0.35);

    if (pickAnimTimer > 0) pickAnimTimer -= dt;
    animateLimbs(girlLimbs, isMoving, walkPhase, true, false, false, pickAnimTimer);

    // Check nearest unpicked flower
    let bestF = null;
    let bestD = CONFIG.flowerPickDistance;
    for (let i = 0; i < flowers.length; i++) {
      const f = flowers[i];
      if (f.picked) continue;
      const d = Math.hypot(girlRoot.position.x - f.obj.position.x, girlRoot.position.z - f.obj.position.z);
      if (d < bestD) {
        bestD = d;
        bestF = f;
      }
    }
    nearestFlower = bestF;
    if (nearestFlower) btnPickFlower.classList.remove('hidden');
    else btnPickFlower.classList.add('hidden');

    // Check Celebration Arrow trigger
    if (celebrationArrow) {
      const dArr = Math.hypot(
        girlRoot.position.x - celebrationArrow.position.x,
        girlRoot.position.z - celebrationArrow.position.z
      );
      if (dArr < CONFIG.arrowTriggerDistance) {
        triggerFinale();
      }
    }

    // Smooth 3rd-person follow camera
    const camDist = 7.4;
    const targetCamPos = new THREE.Vector3(
      girlRoot.position.x + Math.sin(camYaw) * Math.cos(camPitch) * camDist,
      girlRoot.position.y + 1.8 + Math.sin(camPitch) * camDist,
      girlRoot.position.z + Math.cos(camYaw) * Math.cos(camPitch) * camDist
    );
    camera.position.lerp(targetCamPos, 0.1);
    camera.lookAt(girlRoot.position.x, girlRoot.position.y + 3.0, girlRoot.position.z - 1.2);
  } else if (girlRoot && finaleTriggered) {
    // Finale camera sweeps gracefully up toward the starry sky & floral wreath
    const skyTarget = new THREE.Vector3(girlRoot.position.x, girlRoot.position.y + 3.2, girlRoot.position.z + 7.5);
    camera.position.lerp(skyTarget, 0.04);
    camera.lookAt(girlRoot.position.x, girlRoot.position.y + 5.8, girlRoot.position.z - 18);
  }

  if (girlRoot && !finaleTriggered) placeIntroCamera(dt);

  updateMusicEnvelope();

  // Animate launched Wishing Stars rising into the sky
  for (const ws of wishingStars) {
    if (ws.settled) {
      const pulse = 1.6 + Math.sin(clock.elapsedTime * 3 + ws.age) * 0.35;
      ws.sprite.scale.set(pulse, pulse, 1);
      continue;
    }
    ws.age += dt;
    ws.sprite.position.addScaledVector(ws.vel, dt);
    ws.vel.y += 6 * dt;
    if (ws.age > 3.2) ws.settled = true;
  }

  renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();
