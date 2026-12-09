let stars = [];
let orbiters = [];
let waves = [];
let warpStars = [];
let corePos;
let baseCoreY = 0;

// Cinematic Timing (3.6s total sequence, anchored to first rendered frame)
const WARP_DURATION = 2.1;   // 0.0s -> 2.1s: 3D Wormhole Tunnel
const FOLD_DURATION = 1.5;   // 2.1s -> 3.6s: Spacetime Collapse into Gargantua
const TOTAL_INTRO = WARP_DURATION + FOLD_DURATION;

let introPhase = 'WARP';     // 'WARP' -> 'FOLD' -> 'DONE'
let introStartTime = null;
let detonationTriggered = false;
let flashAlpha = 0;
let gargantuaScale = 0;
let vpX = 0;
let vpY = 0;

const STAR_COUNT = 175;
const ORBITER_COUNT = 95;
const WARP_STAR_COUNT = 260;

// Subtle Web Audio Sub-Bass Singularity Synth
function playWormholeSynth(stage) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!window._wormholeAudioCtx) {
      window._wormholeAudioCtx = new AudioCtx();
    }
    const ctx = window._wormholeAudioCtx;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    if (ctx.state !== 'running') return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    if (stage === 'WARP') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(48, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 2.1);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.06, now + 0.5);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 2.15);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 2.2);
    } else if (stage === 'DETONATE') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(115, now);
      osc.frequency.exponentialRampToValueAtTime(32, now + 0.75);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.78);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.8);
    }
  } catch (_) {
    // Ignore browser autoplay audio locks
  }
}

function setup() {
  const cnv = createCanvas(windowWidth, windowHeight);
  cnv.parent('cosmos-canvas');
  pixelDensity(1);

  updateCorePosition();
  initCosmos();
  startWormholeSequence();

  // Fail-safe so hero UI always unlocks even if tab was opened in background
  setTimeout(() => {
    if (introPhase !== 'DONE') {
      triggerSingularityDetonation();
      gargantuaScale = 1;
      introPhase = 'DONE';
    }
  }, 4600);

  const pulseBtn = document.getElementById('pulse-btn');
  if (pulseBtn) {
    pulseBtn.addEventListener('click', () => {
      const targetY = constrain(corePos.y, height * 0.25, height * 0.75);
      spawnGravityWave(corePos.x, targetY);
    });
  }
}

function startWormholeSequence() {
  introPhase = 'WARP';
  introStartTime = null; // Anchored on first draw() frame so zero time is lost on load
  detonationTriggered = false;
  flashAlpha = 0;
  gargantuaScale = 0;
  vpX = width * 0.5;
  vpY = height * 0.5;

  document.body.classList.add('wormhole-active');
  initWarpStars();
  playWormholeSynth('WARP');
}

function initWarpStars() {
  warpStars = [];
  for (let i = 0; i < WARP_STAR_COUNT; i++) {
    const z = random(30, width);
    warpStars.push({
      x: random(-width * 0.95, width * 0.95),
      y: random(-height * 0.95, height * 0.95),
      z,
      pz: z,
      isAmber: random() > 0.72
    });
  }
}

function triggerSingularityDetonation() {
  if (detonationTriggered) return;
  detonationTriggered = true;
  flashAlpha = 235;

  document.body.classList.remove('wormhole-active');
  playWormholeSynth('DETONATE');

  // Double gravitational shockwave from Gargantua's core
  spawnGravityWave(corePos.x, corePos.y);
  setTimeout(() => spawnGravityWave(corePos.x, corePos.y), 190);

  for (const p of orbiters) {
    const pushDir = p5.Vector.sub(p.pos, corePos).normalize();
    p.vel.add(pushDir.mult(1.75));
  }
}
function updateCorePosition() {
  if (width > 900) {
    baseCoreY = height * 0.48;
    corePos = createVector(width * 0.69, baseCoreY - window.scrollY * 0.45);
  } else {
    baseCoreY = height * 0.34;
    corePos = createVector(width * 0.5, baseCoreY - window.scrollY * 0.45);
  }
}
function initCosmos() {
  stars = [];
  orbiters = [];

  for (let i = 0; i < STAR_COUNT; i++) {
    stars.push({
      x: random(width),
      y: random(height),
      size: random(0.9, 2.4),
      depth: random(0.15, 0.85),
      twinkleOffset: random(TWO_PI),
      tint: random() > 0.78 ? color(56, 189, 248, 215) : color(248, 250, 252, 190)
    });
  }

  for (let i = 0; i < ORBITER_COUNT; i++) {
    orbiters.push(createOrbiter());
  }
}

function createOrbiter() {
  const radius = random(68, min(width, height) * 0.45);
  const angle = random(TWO_PI);
  const pos = createVector(
    corePos.x + cos(angle) * radius,
    corePos.y + sin(angle) * radius * 0.62
  );

  const speed = sqrt(3100 / radius);
  const vel = createVector(-sin(angle) * speed, cos(angle) * speed * 0.62);

  const isWarm = random() > 0.58;
  return {
    pos,
    vel,
    size: random(1.8, 3.6),
    col: isWarm ? color(251, 191, 36, 220) : color(56, 189, 248, 215),
    trail: []
  };
}

function draw() {
  if (introStartTime === null) {
    introStartTime = millis();
  }

  blendMode(BLEND);
  background(4, 6, 12, introPhase === 'DONE' ? 225 : 242);

  const elapsed = (millis() - introStartTime) / 1000;

  // Phase 1 & 2: Extended 3.6s Interstellar Wormhole -> Spacetime Fold
  if (introPhase !== 'DONE') {
    if (elapsed < WARP_DURATION) {
      introPhase = 'WARP';
      drawWormholeWarp(elapsed);
    } else if (elapsed < TOTAL_INTRO) {
      introPhase = 'FOLD';
      const foldProgress = constrain((elapsed - WARP_DURATION) / FOLD_DURATION, 0, 1);
      drawSpacetimeFold(foldProgress);

      // Grow Gargantua inside the collapsing singularity
      gargantuaScale = constrain(map(foldProgress, 0.35, 1, 0, 1), 0, 1);

      if (foldProgress >= 0.72 && !detonationTriggered) {
        triggerSingularityDetonation();
      }
    } else {
      triggerSingularityDetonation();
      gargantuaScale = 1;
      introPhase = 'DONE';
    }
  } else {
    gargantuaScale = lerp(gargantuaScale, 1, 0.12);
  }

  // Smoothly drift Gargantua upward on scroll so lower sections stay clean
  const targetCoreY = baseCoreY - window.scrollY * 0.55;
  corePos.y = lerp(corePos.y, targetCoreY, 0.18);

  if (gargantuaScale > 0.02) {
    if (corePos.y > -420) {
      drawGargantua(gargantuaScale);
      if (introPhase === 'DONE' || detonationTriggered) {
        updateAndDrawOrbiters();
      }
    }
  }

  if (introPhase === 'DONE' || detonationTriggered) {
    drawStarfield();
  }

  // Relativistic Detonation Flash
  if (flashAlpha > 1) {
    blendMode(ADD);
    noStroke();
    fill(56, 189, 248, flashAlpha * 0.24);
    rect(0, 0, width, height);
    fill(254, 243, 199, flashAlpha * 0.65);
    circle(corePos.x, corePos.y, map(flashAlpha, 235, 0, 40, 520));
    blendMode(BLEND);
    flashAlpha *= 0.89;
  }

  updateAndDrawWaves();
  updateTelemetryHUD();
}

function drawWormholeWarp(elapsed) {
  // Moving cursor steers the wormhole vanishing point in real time
  const targetVpX = width * 0.5 + (constrain(mouseX, 0, width) - width * 0.5) * 0.38;
  const targetVpY = height * 0.5 + (constrain(mouseY, 0, height) - height * 0.5) * 0.38;
  vpX = lerp(vpX, targetVpX, 0.12);
  vpY = lerp(vpY, targetVpY, 0.12);

  const speed = map(elapsed, 0, WARP_DURATION, 16, 68);

  blendMode(ADD);

  // Relativistic Wormhole Mouth Rings
  noFill();
  for (let i = 1; i <= 7; i++) {
    const ringRadius = ((elapsed * 360 + i * 130) % 900) + 35;
    const ringAlpha = map(ringRadius, 35, 935, 85, 0);
    stroke(i % 2 === 0 ? color(251, 191, 36, ringAlpha * 0.7) : color(56, 189, 248, ringAlpha));
    strokeWeight(1.4);
    ellipse(vpX, vpY, ringRadius * 2.15, ringRadius * 1.85);
  }

  // 3D Z-Axis Hyperspace Star Streaks
  for (const ws of warpStars) {
    ws.pz = ws.z;
    ws.z -= speed;

    if (ws.z < 12) {
      ws.x = random(-width * 0.95, width * 0.95);
      ws.y = random(-height * 0.95, height * 0.95);
      ws.z = width;
      ws.pz = ws.z;
    }

    const sx = vpX + (ws.x / ws.z) * (width * 0.46);
    const sy = vpY + (ws.y / ws.z) * (width * 0.46);
    const px = vpX + (ws.x / ws.pz) * (width * 0.46);
    const py = vpY + (ws.y / ws.pz) * (width * 0.46);

    const alpha = map(ws.z, 12, width, 245, 18);
    const weight = map(ws.z, 12, width, 3.0, 0.5);

    stroke(ws.isAmber ? color(251, 191, 36, alpha * 0.9) : color(56, 189, 248, alpha));
    strokeWeight(weight);
    line(px, py, sx, sy);
  }

  // Luminous Tunnel Core
  noStroke();
  fill(56, 189, 248, 42);
  circle(vpX, vpY, 120);
  fill(254, 243, 199, 215);
  circle(vpX, vpY, 14);

  blendMode(BLEND);
}

function drawSpacetimeFold(progress) {
  const ease = progress < 0.5
    ? 4 * progress * progress * progress
    : 1 - pow(-2 * progress + 2, 3) / 2;

  const currentX = lerp(vpX, corePos.x, ease);
  const currentY = lerp(vpY, corePos.y, ease);
  const swirlTwist = ease * TWO_PI * 1.65;
  const collapseScale = max(0.02, 1 - ease * 0.95);

  blendMode(ADD);

  for (const ws of warpStars) {
    const baseSX = (ws.x / max(ws.z, 25)) * (width * 0.46);
    const baseSY = (ws.y / max(ws.z, 25)) * (width * 0.46);

    const r = sqrt(baseSX * baseSX + baseSY * baseSY) * collapseScale;
    const theta = atan2(baseSY, baseSX) + swirlTwist;

    const sx = currentX + cos(theta) * r;
    const sy = currentY + sin(theta) * r * 0.78;

    const tailR = r * (1.32 - ease * 0.24);
    const tailTheta = theta - 0.34;
    const px = currentX + cos(tailTheta) * tailR;
    const py = currentY + sin(tailTheta) * tailR * 0.78;

    const alpha = map(progress, 0, 1, 230, 35);
    stroke(ws.isAmber ? color(251, 191, 36, alpha) : color(56, 189, 248, alpha));
    strokeWeight(map(progress, 0, 1, 2.4, 1.1));
    line(px, py, sx, sy);
  }

  noFill();
  stroke(56, 189, 248, 220);
  strokeWeight(2.2);
  circle(currentX, currentY, lerp(180, 92, ease));

  blendMode(BLEND);
}

// =========================================================================
// GARGANTUA BLACK HOLE (Einstein Lensing Halo + Relativistic Accretion Disk)
// =========================================================================
function drawGargantua(scaleAmt) {
  const s = scaleAmt * (width > 900 ? 1.0 : 0.74);
  const spin = frameCount * 0.015;

  push();
  translate(corePos.x, corePos.y);
  scale(s);
  rotate(-0.22); // Iconic Gargantua relativistic tilt

  // 1. Volumetric Deep-Space Nebula Glow (Additive)
  blendMode(ADD);
  noStroke();
  for (let r = 270; r > 60; r -= 35) {
    const a = map(r, 60, 270, 16, 1.5);
    fill(251, 191, 36, a * 0.7);
    ellipse(0, 0, r * 2.4, r * 0.65);
    fill(56, 189, 248, a);
    circle(0, 0, r * 1.45);
  }

  // 2. Warped Upper & Lower Einstein Lensing Arches (Light bent over/under shadow)
  noFill();
  for (let i = 0; i < 6; i++) {
    const w = 132 + i * 11;
    const h = 128 + i * 12;
    const alpha = map(i, 0, 5, 165, 22);

    // Upper lensed arch
    stroke(i < 2 ? color(254, 243, 199, alpha) : color(251, 191, 36, alpha));
    strokeWeight(map(i, 0, 5, 3.2, 1.0));
    arc(0, -4, w, h, PI + 0.14, TWO_PI - 0.14);

    // Lower lensed reflection arch
    stroke(i < 2 ? color(251, 191, 36, alpha * 0.85) : color(56, 189, 248, alpha * 0.75));
    strokeWeight(map(i, 0, 5, 2.6, 0.9));
    arc(0, 4, w * 0.94, h * 0.86, 0.18, PI - 0.18);
  }

  // 3. Back Half of Horizontal Accretion Disk (Behind Black Hole Shadow)
  for (let i = 0; i < 7; i++) {
    const diskW = 155 + i * 34;
    const diskH = 26 + i * 6.5;
    const alpha = map(i, 0, 6, 190, 24);
    stroke(i < 3 ? color(254, 243, 199, alpha) : (i < 5 ? color(251, 191, 36, alpha) : color(56, 189, 248, alpha)));
    strokeWeight(map(i, 0, 6, 4.0, 1.2));
    arc(0, 0, diskW, diskH, PI, TWO_PI);
  }

  // 4. Pitch-Black Event Horizon Shadow (Occludes Back Disk)
  blendMode(BLEND);
  noStroke();
  fill(2, 3, 8);
  circle(0, 0, 92);

  // Razor-Sharp Relativistic Photon Ring around Event Horizon
  blendMode(ADD);
  noFill();
  stroke(254, 249, 195, 235);
  strokeWeight(2.0);
  circle(0, 0, 94);

  stroke(56, 189, 248, 160);
  strokeWeight(1.2);
  circle(0, 0, 100);

  // 5. Front Half of Horizontal Accretion Disk (Sweeping IN FRONT of Black Hole!)
  for (let i = 0; i < 8; i++) {
    const diskW = 148 + i * 35;
    const diskH = 24 + i * 6.8;
    const alpha = map(i, 0, 7, 225, 26);

    stroke(
      i < 2
        ? color(255, 251, 235, alpha)
        : i < 5
          ? color(251, 191, 36, alpha)
          : color(56, 189, 248, alpha)
    );
    strokeWeight(map(i, 0, 7, 4.6, 1.2));
    arc(0, 0, diskW, diskH, -0.06, PI + 0.06);
  }

  // 6. Swirling Plasma Filaments on the Front Disk
  noStroke();
  for (let k = 0; k < 18; k++) {
    const angle = (spin * (1 + (k % 3) * 0.25) + k * 0.35) % PI;
    const rx = 72 + (k % 6) * 24;
    const ry = 13 + (k % 6) * 4.5;
    const px = cos(angle) * rx;
    const py = sin(angle) * ry;
    fill(k % 2 === 0 ? color(254, 243, 199, 190) : color(56, 189, 248, 175));
    ellipse(px, py, 10, 2.2);
  }

  blendMode(BLEND);
  pop();
}

function drawStarfield() {
  const parallaxX = (mouseX - width * 0.5) * 0.03;
  const parallaxY = ((mouseY + window.scrollY * 0.35) - height * 0.5) * 0.03;

  noStroke();
  for (const s of stars) {
    let sx = (((s.x - parallaxX * s.depth) % width) + width) % width;
    let sy = (((s.y - parallaxY * s.depth) % height) + height) % height;

    // Cursor gravitational lensing deflection anywhere on the page
    const dx = sx - mouseX;
    const dy = sy - mouseY;
    const distSq = dx * dx + dy * dy;
    if (distSq < 20000 && distSq > 25) {
      const d = sqrt(distSq);
      const lensPush = map(d, 5, 141, 16, 0);
      sx += (dx / d) * lensPush;
      sy += (dy / d) * lensPush;
    }

    // Ripple deflection when click shockwaves pass stars in lower sections
    for (const w of waves) {
      const wdx = sx - w.x;
      const wdy = sy - w.y;
      const wd = sqrt(wdx * wdx + wdy * wdy);
      if (abs(wd - w.r) < 24 && wd > 1) {
        const ripplePush = map(abs(wd - w.r), 0, 24, 9, 0);
        sx += (wdx / wd) * ripplePush;
        sy += (wdy / wd) * ripplePush;
      }
    }

    const flicker = 0.65 + 0.35 * sin(frameCount * 0.03 + s.twinkleOffset);
    fill(red(s.tint), green(s.tint), blue(s.tint), alpha(s.tint) * flicker);
    circle(sx, sy, s.size);
  }
}

function updateAndDrawOrbiters() {
  const mouseActive = mouseX > 0 && mouseY > 0;
  const mouseVec = createVector(mouseX, mouseY);

  for (const p of orbiters) {
    const toCore = p5.Vector.sub(corePos, p.pos);
    const dCore = constrain(toCore.mag(), 54, 600);
    toCore.normalize();
    const gCore = 3100 / (dCore * dCore);
    p.vel.add(toCore.mult(gCore));

    if (mouseActive) {
      const toMouse = p5.Vector.sub(mouseVec, p.pos);
      const dMouse = toMouse.mag();
      if (dMouse < 220 && dMouse > 18) {
        toMouse.normalize();
        const gMouse = map(dMouse, 18, 220, 0.22, 0);
        p.vel.add(toMouse.mult(gMouse));
      }
    }

    p.vel.limit(6.8);
    p.pos.add(p.vel);

    p.trail.push(p.pos.copy());
    if (p.trail.length > 7) p.trail.shift();

    noFill();
    for (let i = 1; i < p.trail.length; i++) {
      const a = map(i, 0, p.trail.length, 0, 130);
      stroke(red(p.col), green(p.col), blue(p.col), a);
      strokeWeight(p.size * 0.6);
      line(p.trail[i - 1].x, p.trail[i - 1].y, p.trail[i].x, p.trail[i].y);
    }

    noStroke();
    fill(p.col);
    circle(p.pos.x, p.pos.y, p.size);
  }
}

function updateAndDrawWaves() {
  for (let i = waves.length - 1; i >= 0; i--) {
    const w = waves[i];
    w.r += 7.5;
    w.alpha -= 2.8;

    noFill();
    stroke(56, 189, 248, w.alpha);
    strokeWeight(1.6);
    circle(w.x, w.y, w.r * 2);

    stroke(251, 191, 36, w.alpha * 0.5);
    strokeWeight(1);
    circle(w.x, w.y, w.r * 1.65);

    for (const p of orbiters) {
      const d = dist(w.x, w.y, p.pos.x, p.pos.y);
      if (abs(d - w.r) < 12) {
        p.vel.mult(1.03);
      }
    }

    if (w.alpha <= 0) {
      waves.splice(i, 1);
    }
  }
}

function spawnGravityWave(x, y) {
  waves.push({ x, y, r: 10, alpha: 205 });
}

function mousePressed() {
  if (introPhase !== 'DONE') {
    triggerSingularityDetonation();
    gargantuaScale = 1;
    introPhase = 'DONE';
    return;
  }

  const jarvisOpen = document.getElementById('jarvis-overlay')?.classList.contains('active');
  if (!jarvisOpen && mouseX >= 0 && mouseX <= width && mouseY >= 0 && mouseY <= height) {
    spawnGravityWave(mouseX, mouseY);
  }
}

function doubleClicked() {
  if (window.scrollY < 120 && introPhase === 'DONE') {
    const jarvisOpen = document.getElementById('jarvis-overlay')?.classList.contains('active');
    if (!jarvisOpen) {
      startWormholeSequence();
    }
  }
}

function updateTelemetryHUD() {
  if (frameCount % 4 !== 0) return;

  const coordEl = document.getElementById('hud-coords');
  if (coordEl) {
    const raHours = floor(map(constrain(mouseX, 0, width), 0, width, 0, 24));
    const raMins = floor(map((mouseX * 7) % max(width, 1), 0, max(width, 1), 0, 60));
    const decDeg = floor(map(constrain(mouseY, 0, height), 0, height, 89, -89));
    const decSign = decDeg >= 0 ? '+' : '-';
    const absDec = nf(abs(decDeg), 2);
    coordEl.textContent = `RA ${nf(raHours, 2)}h ${nf(raMins, 2)}m | DEC ${decSign}${absDec}° 14'`;
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  updateCorePosition();
}