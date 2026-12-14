(() => {
  const container = document.getElementById('cosmos-canvas');
  const warpGate = document.getElementById('warp-gate');
  const warpCanvas = document.getElementById('warp-canvas');
  const warpFlash = document.getElementById('warp-flash');
  const warpVelocityEl = document.getElementById('warp-velocity');
  const warpStatusEl = document.getElementById('warp-status');
  const warpBarFill = document.getElementById('warp-bar-fill');
  const warpSkipBtn = document.getElementById('warp-skip-btn');
  const pulseBtn = document.getElementById('pulse-btn');
  const brandLink = document.querySelector('.brand');

  if (!container) return;

  // ------------------------------------------------------------------
  // 1. GLOBAL VIEWPORT #00E5FF GRAVITY PULSE OVERLAY (Works Anywhere)
  // ------------------------------------------------------------------
  const existingPulseCanvas = document.getElementById('global-gravity-pulse');
  if (existingPulseCanvas) existingPulseCanvas.remove();

  const pulseCanvas = document.createElement('canvas');
  pulseCanvas.id = 'global-gravity-pulse';
  pulseCanvas.style.position = 'fixed';
  pulseCanvas.style.inset = '0';
  pulseCanvas.style.width = '100vw';
  pulseCanvas.style.height = '100vh';
  pulseCanvas.style.pointerEvents = 'none';
  pulseCanvas.style.zIndex = '9990';
  document.body.appendChild(pulseCanvas);

  const pulseCtx = pulseCanvas.getContext('2d');
  const activePulses = [];
  let pulseLoopRunning = false;

  function resizePulseCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    pulseCanvas.width = Math.floor(window.innerWidth * dpr);
    pulseCanvas.height = Math.floor(window.innerHeight * dpr);
    if (pulseCtx) pulseCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resizePulseCanvas);
  resizePulseCanvas();

  function spawnClickGravityPulse(x, y) {
    const sparks = Array.from({ length: 16 }, (_, i) => {
      const angle = (Math.PI * 2 * i) / 16 + (Math.random() - 0.5) * 0.25;
      return {
        angle,
        speed: 1.6 + Math.random() * 2.2,
        size: 1.2 + Math.random() * 1.5
      };
    });

    activePulses.push({
      x,
      y,
      progress: 0,
      maxRadius: Math.min(Math.max(window.innerWidth, window.innerHeight) * 0.24, 320),
      sparks
    });

    if (!pulseLoopRunning) {
      pulseLoopRunning = true;
      requestAnimationFrame(renderClickPulses);
    }
  }

  function renderClickPulses() {
    if (!pulseCtx) {
      pulseLoopRunning = false;
      return;
    }

    pulseCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    for (let i = activePulses.length - 1; i >= 0; i--) {
      const p = activePulses[i];
      p.progress += 0.022;

      if (p.progress >= 1) {
        activePulses.splice(i, 1);
        continue;
      }

      const ease = 1 - Math.pow(1 - p.progress, 3);
      const fade = 1 - Math.pow(p.progress, 1.6);
      const rPrimary = 8 + ease * p.maxRadius;
      const rEcho = Math.max(0, rPrimary * 0.62);

      pulseCtx.save();

      // 1. Soft #00E5FF radial gravitational field glow
      const fieldGrad = pulseCtx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rPrimary);
      fieldGrad.addColorStop(0, `rgba(0, 229, 255, ${fade * 0.16})`);
      fieldGrad.addColorStop(0.7, `rgba(0, 229, 255, ${fade * 0.08})`);
      fieldGrad.addColorStop(1, 'rgba(0, 229, 255, 0)');
      pulseCtx.fillStyle = fieldGrad;
      pulseCtx.beginPath();
      pulseCtx.arc(p.x, p.y, rPrimary, 0, Math.PI * 2);
      pulseCtx.fill();

      // 2. Primary #00E5FF Electric Cyan shockwave ring
      pulseCtx.strokeStyle = `rgba(0, 229, 255, ${fade * 0.95})`;
      pulseCtx.lineWidth = Math.max(1.2, 3.4 * (1 - p.progress * 0.55));
      pulseCtx.shadowColor = '#00E5FF';
      pulseCtx.shadowBlur = 20;
      pulseCtx.beginPath();
      pulseCtx.arc(p.x, p.y, rPrimary, 0, Math.PI * 2);
      pulseCtx.stroke();

      // 3. Secondary harmonic echo ring
      if (rEcho > 6) {
        pulseCtx.strokeStyle = `rgba(0, 229, 255, ${fade * 0.52})`;
        pulseCtx.lineWidth = 1.4;
        pulseCtx.beginPath();
        pulseCtx.arc(p.x, p.y, rEcho, 0, Math.PI * 2);
        pulseCtx.stroke();
      }

      // 4. Initial core flash at click point
      if (p.progress < 0.35) {
        const coreFade = 1 - p.progress / 0.35;
        pulseCtx.fillStyle = `rgba(224, 252, 255, ${coreFade * 0.95})`;
        pulseCtx.beginPath();
        pulseCtx.arc(p.x, p.y, 5 * coreFade + 1.5, 0, Math.PI * 2);
        pulseCtx.fill();
      }

      // 5. Outward #00E5FF spacetime particles
      pulseCtx.shadowBlur = 10;
      for (const s of p.sparks) {
        const dist = ease * p.maxRadius * (0.45 + s.speed * 0.24);
        const sx = p.x + Math.cos(s.angle) * dist;
        const sy = p.y + Math.sin(s.angle) * dist;
        pulseCtx.fillStyle = `rgba(0, 229, 255, ${fade * 0.88})`;
        pulseCtx.beginPath();
        pulseCtx.arc(sx, sy, s.size * (1 - p.progress * 0.4), 0, Math.PI * 2);
        pulseCtx.fill();
      }

      pulseCtx.restore();
    }

    if (activePulses.length > 0) {
      requestAnimationFrame(renderClickPulses);
    } else {
      pulseLoopRunning = false;
    }
  }

  // ------------------------------------------------------------------
  // 2. OPTIONAL WEB AUDIO COSMIC PULSE (User-Gesture Safe)
  // ------------------------------------------------------------------
  function playCosmicHarmonic(freqBase = 92.5, duration = 1.1) {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }

      const now = ctx.currentTime;
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, now);
      master.gain.exponentialRampToValueAtTime(0.065, now + 0.08);
      master.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      master.connect(ctx.destination);

      [freqBase, freqBase * 1.5].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        osc.type = idx === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, now);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.04, now + duration);
        osc.connect(master);
        osc.start(now);
        osc.stop(now + duration);
      });
    } catch (_) {
      // Ignore browser audio restrictions silently
    }
  }

  // ------------------------------------------------------------------
  // 3. QUANTUM GLYPH DECODER FOR FROSTED GLASS HERO CARD
  // ------------------------------------------------------------------
  const GLYPHS = '∑ΔΩΨλΦΘ01アイウエオカキクケコ';

  function decodeHeroTypography() {
    const targets = document.querySelectorAll(
      '.hero .eyebrow .mono-tag:first-child, .hero .hero-title span, .hero .hero-subtitle'
    );

    targets.forEach((el, groupIdx) => {
      const original = el.dataset.originalText || el.textContent.trim();
      el.dataset.originalText = original;

      setTimeout(() => {
        let iteration = 0;
        const totalSteps = Math.max(original.length, 20);
        const timer = setInterval(() => {
          el.textContent = original
            .split('')
            .map((char, index) => {
              if (char === ' ') return ' ';
              if (index < iteration) return original[index];
              return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
            })
            .join('');

          iteration += original.length / totalSteps;
          if (iteration >= original.length) {
            el.textContent = original;
            clearInterval(timer);
          }
        }, 32);
      }, groupIdx * 150);
    });
  }

  // ------------------------------------------------------------------
  // 4. DUAL-LAYER COSMOS STAGE (Gargantua Shader + Stardust)
  // ------------------------------------------------------------------
  container.innerHTML = '';

  const glCanvas = document.createElement('canvas');
  glCanvas.style.position = 'absolute';
  glCanvas.style.inset = '0';
  glCanvas.style.width = '100%';
  glCanvas.style.height = '100%';
  glCanvas.style.display = 'block';
  glCanvas.style.pointerEvents = 'none';
  container.appendChild(glCanvas);

  const fxCanvas = document.createElement('canvas');
  fxCanvas.style.position = 'absolute';
  fxCanvas.style.inset = '0';
  fxCanvas.style.width = '100%';
  fxCanvas.style.height = '100%';
  fxCanvas.style.display = 'block';
  fxCanvas.style.pointerEvents = 'none';
  container.appendChild(fxCanvas);

  const gl =
    glCanvas.getContext('webgl', { antialias: true, alpha: false }) ||
    glCanvas.getContext('experimental-webgl');

  let uZoom = 0.0;
  let uScroll = 0.0;
  let uShock = 0.0;
  let shockActive = false;
  let hudOpacity = 0.0;
  let cometBurstProgress = 1.0;

  const comets = Array.from({ length: 190 }, () => {
    const angle = Math.random() * Math.PI * 2;
    const dist = 0.04 + Math.random() * 0.65;
    return {
      angle,
      baseDist: dist,
      speed: 0.25 + Math.random() * 0.55,
      size: 1.1 + Math.random() * 1.9,
      hue: Math.random() > 0.28 ? 190 : 42
    };
  });

  function triggerGargantuaWave(withSound = false) {
    uShock = 0.01;
    shockActive = true;
    if (withSound) playCosmicHarmonic(92.5, 1.1);
  }

  // Global click listener: fires #00E5FF pulse wherever you click on the portfolio
  document.addEventListener('pointerdown', (e) => {
    spawnClickGravityPulse(e.clientX, e.clientY);
    if (window.scrollY < window.innerHeight) {
      triggerGargantuaWave(true);
    }
  });

  // Also highlight the "Trigger Gravity Pulse" button when clicked
  pulseBtn?.addEventListener('click', () => {
    pulseBtn.style.borderColor = '#00E5FF';
    pulseBtn.style.boxShadow = '0 0 24px rgba(0, 229, 255, 0.65)';
    setTimeout(() => {
      pulseBtn.style.borderColor = '';
      pulseBtn.style.boxShadow = '';
    }, 950);
  });

  if (gl) {
    const vsSource = `
      attribute vec2 a_position;
      void main() {
        gl_Position = vec4(a_position, 0.0, 1.0);
      }
    `;

    const fsSource = `
      precision highp float;

      uniform vec2 u_resolution;
      uniform float u_time;
      uniform vec2 u_mouse;
      uniform float u_zoom;
      uniform float u_scroll;
      uniform float u_shock;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      vec2 hash2(vec2 p) {
        return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
          f.y
        );
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float amp = 0.5;
        for (int i = 0; i < 4; i++) {
          v += amp * noise(p);
          p *= 2.03;
          amp *= 0.5;
        }
        return v;
      }

      vec3 renderStarfield(vec2 uv, float time, float zoomScale) {
        vec2 zoomedUV = uv * mix(1.25, 0.88, clamp(zoomScale, 0.0, 1.2));
        vec3 stars = vec3(0.008, 0.012, 0.020);
        for (int layer = 0; layer < 3; layer++) {
          float fl = float(layer);
          float scale = 28.0 + fl * 24.0;
          vec2 grid = zoomedUV * scale + vec2(fl * 17.3, time * 0.012 * (fl + 1.0));
          vec2 id = floor(grid);
          vec2 f = fract(grid) - 0.5;
          vec2 rnd = hash2(id + fl * 61.0);

          if (rnd.x > 0.68) {
            vec2 offset = (rnd - 0.5) * 0.65;
            float d = length(f - offset);
            float twinkle = 0.65 + 0.35 * sin(time * (2.2 + rnd.y * 4.0) + rnd.x * 42.0);
            float brightness = smoothstep(0.085, 0.0, d) * twinkle * (0.55 + 0.45 * rnd.y);
            vec3 starTint = mix(vec3(0.80, 0.90, 1.0), vec3(1.0, 0.85, 0.58), fract(rnd.x * 19.0));
            stars += starTint * brightness * (1.15 - fl * 0.22);
          }
        }
        return stars;
      }

      vec4 sampleAccretionDisk(vec3 hitPos, vec3 rayDir) {
        float r = length(hitPos.xz);
        float innerR = 1.32;
        float outerR = 5.65;
        if (r < innerR || r > outerR) return vec4(0.0);

        float radialNorm = (r - innerR) / (outerR - innerR);
        float angle = atan(hitPos.z, hitPos.x);

        float speed = 1.95 / pow(max(r, 0.35), 1.28);
        float rotAngle = angle + u_time * speed;

        // #00E5FF Electric Cyan gravitational wave ripple across the disk
        float shockFrontR = 1.25 + u_shock * 5.2;
        float waveEnv = exp(-abs(r - shockFrontR) * 2.1) * (1.0 - u_shock) * step(0.001, u_shock);
        float waveRipple = sin((r - shockFrontR) * 11.0) * waveEnv;

        float fbmTurb = fbm(vec2(r * 3.2 - u_time * 0.25, rotAngle * 2.5));
        float mainBands = sin(r * 22.0 + waveRipple * 5.5 + fbmTurb * 4.2) * 0.5 + 0.5;
        float fineThreads = sin(r * 54.0 - u_time * 1.5 + fbmTurb * 2.0) * 0.5 + 0.5;
        float spiralFlow = fbm(vec2(r * 2.4 - u_time * 0.32, rotAngle * 3.5));

        float emberField = noise(vec2(r * 5.2, rotAngle * 6.0));
        float brightEmbers = pow(max(emberField, 0.0), 7.0) * 2.4;
        float darkChunks = smoothstep(0.82, 0.91, noise(vec2(r * 4.8 + 11.0, rotAngle * 5.5 + 4.0)));

        float density = mix(mainBands, fineThreads, 0.38) * 0.72 + spiralFlow * 0.62 + brightEmbers + waveEnv * 0.55;
        float innerRamp = smoothstep(0.0, 0.055, radialNorm);
        float outerFade = 1.0 - smoothstep(0.42, 1.0, radialNorm);
        density *= innerRamp * outerFade;

        vec3 tangentVel = normalize(vec3(hitPos.z, 0.0, -hitPos.x));
        float doppler = dot(tangentVel, -rayDir);
        float beaming = clamp(1.05 + doppler * 0.62, 0.55, 1.85);

        vec3 coreWhiteGold = vec3(1.0, 0.97, 0.86);
        vec3 blazingGold   = vec3(1.0, 0.76, 0.26);
        vec3 fieryAmber    = vec3(0.92, 0.48, 0.09);
        vec3 moltenBronze  = vec3(0.44, 0.18, 0.03);
        vec3 electricCyan  = vec3(0.0, 0.898, 1.0); // #00E5FF

        vec3 fireCol = mix(coreWhiteGold, blazingGold, smoothstep(0.0, 0.24, radialNorm));
        fireCol = mix(fireCol, fieryAmber, smoothstep(0.24, 0.62, radialNorm));
        fireCol = mix(fireCol, moltenBronze, smoothstep(0.62, 1.0, radialNorm));
        fireCol *= (1.0 - darkChunks * 0.72 * smoothstep(0.15, 0.7, radialNorm));
        fireCol = mix(fireCol, electricCyan * 1.45, clamp(waveEnv * 1.35, 0.0, 0.92));

        vec3 finalCol = fireCol * density * beaming * 1.55;
        float alpha = clamp(density * 0.96, 0.0, 0.98);
        return vec4(finalCol, alpha);
      }

      void main() {
        vec2 uv = (gl_FragCoord.xy - 0.5 * u_resolution.xy) / u_resolution.y;

        float yaw = (u_mouse.x - 0.5) * 0.95 + sin(u_time * 0.14) * 0.10;
        float pitch = mix(0.11, 0.44, u_mouse.y) + u_scroll * 0.25;
        float camDist = mix(15.5, 5.45, clamp(u_zoom, 0.0, 1.15)) - u_scroll * 1.8;

        vec3 camPos = vec3(
          camDist * cos(pitch) * sin(yaw),
          camDist * sin(pitch),
          camDist * cos(pitch) * cos(yaw)
        );

        vec3 target = vec3(0.0, -0.02, 0.0);
        vec3 forward = normalize(target - camPos);
        vec3 right = normalize(cross(forward, vec3(0.0, 1.0, 0.0)));
        vec3 up = cross(right, forward);

        vec3 rayPos = camPos;
        vec3 rayDir = normalize(forward + uv.x * right * 1.15 + uv.y * up * 1.15);

        vec3 bgStars = renderStarfield(uv + vec2(yaw * 0.12, pitch * 0.12), u_time, u_zoom);
        vec3 accumColor = vec3(0.0);
        float accumAlpha = 0.0;
        bool hitHorizon = false;
        float minRadius = 100.0;
        float horizonR = 1.0;

        for (int i = 0; i < 145; i++) {
          float r = length(rayPos);
          minRadius = min(minRadius, r);

          if (r < horizonR) {
            hitHorizon = true;
            break;
          }
          if (r > 22.0 || accumAlpha > 0.985) break;

          vec3 angMom = cross(rayPos, rayDir);
          float h2 = dot(angMom, angMom);
          vec3 accel = -1.5 * horizonR * h2 * rayPos / pow(max(r, 0.25), 5.0);

          float dt = clamp(r * 0.062, 0.055, 0.42);
          vec3 nextDir = normalize(rayDir + accel * dt);
          vec3 nextPos = rayPos + nextDir * dt;

          if (rayPos.y * nextPos.y <= 0.0) {
            float tCross = abs(rayPos.y) / (abs(rayPos.y) + abs(nextPos.y) + 0.00001);
            vec3 hitPos = mix(rayPos, nextPos, tCross);
            vec4 diskSample = sampleAccretionDisk(hitPos, nextDir);

            if (diskSample.a > 0.001) {
              accumColor += (1.0 - accumAlpha) * diskSample.rgb;
              accumAlpha += (1.0 - accumAlpha) * diskSample.a;
            }
          }

          rayPos = nextPos;
          rayDir = nextDir;
        }

        if (!hitHorizon) {
          accumColor += (1.0 - accumAlpha) * bgStars;

          float ringDist = abs(minRadius - 1.02);
          float photonRing = exp(-ringDist * 30.0) * 1.15;
          float goldenHalo = exp(-max(minRadius - 1.0, 0.0) * 1.85) * 0.34;
          accumColor += vec3(1.0, 0.88, 0.58) * photonRing * (1.0 - accumAlpha * 0.4);
          accumColor += vec3(0.95, 0.62, 0.18) * goldenHalo * (1.0 - accumAlpha * 0.5);
        }

        vec2 screenUV = gl_FragCoord.xy / u_resolution.xy;
        float vignette = smoothstep(1.25, 0.36, length(screenUV - 0.5));
        accumColor *= mix(0.72, 1.04, vignette);
        accumColor *= (1.0 - u_scroll * 0.42);

        accumColor = (accumColor * (2.51 * accumColor + 0.03)) / (accumColor * (2.43 * accumColor + 0.59) + 0.14);
        accumColor = pow(max(accumColor, 0.0), vec3(0.90));

        // #00E5FF Electric Cyan plasma shockwave around Gargantua
        if (u_shock > 0.001 && u_shock < 0.999) {
          float screenR = length(uv);
          float angle = atan(uv.y, uv.x);
          float shockRadius = mix(0.05, 1.35, pow(u_shock, 0.82));
          float plasmaTurb = fbm(vec2(cos(angle) * 3.5 + u_shock * 2.0, sin(angle) * 3.5 - u_time * 1.5));
          float distortedR = screenR + (plasmaTurb - 0.5) * 0.085 * (1.0 - u_shock * 0.35);

          float waveFade = smoothstep(0.0, 0.06, u_shock) * (1.0 - smoothstep(0.65, 1.0, u_shock));
          float ringCore = exp(-abs(distortedR - shockRadius) * 24.0) * waveFade;
          float ringCloud = exp(-abs(distortedR - shockRadius) * 6.5) * waveFade * (0.55 + plasmaTurb * 0.7);

          vec3 electricCyan = vec3(0.0, 0.898, 1.0); // #00E5FF
          accumColor = mix(accumColor, electricCyan, clamp(ringCloud * 0.78 + ringCore * 0.95, 0.0, 0.96));
          accumColor += electricCyan * ringCore * 0.45;
        }

        gl_FragColor = vec4(accumColor, 1.0);
      }
    `;

    function compileShader(type, src) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        gl.deleteShader(s);
        return null;
      }
      return s;
    }

    const vs = compileShader(gl.VERTEX_SHADER, vsSource);
    const fs = compileShader(gl.FRAGMENT_SHADER, fsSource);

    if (vs && fs) {
      const program = gl.createProgram();
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      gl.useProgram(program);

      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
        gl.STATIC_DRAW
      );

      const posLoc = gl.getAttribLocation(program, 'a_position');
      gl.enableVertexAttribArray(posLoc);
      gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

      const resLoc = gl.getUniformLocation(program, 'u_resolution');
      const timeLoc = gl.getUniformLocation(program, 'u_time');
      const mouseLoc = gl.getUniformLocation(program, 'u_mouse');
      const zoomLoc = gl.getUniformLocation(program, 'u_zoom');
      const scrollLoc = gl.getUniformLocation(program, 'u_scroll');
      const shockLoc = gl.getUniformLocation(program, 'u_shock');

      let targetX = 0.50;
      let targetY = 0.24;
      let curX = targetX;
      let curY = targetY;

      window.addEventListener('pointermove', (e) => {
        targetX = e.clientX / Math.max(window.innerWidth, 1);
        targetY = 1.0 - e.clientY / Math.max(window.innerHeight, 1);
      });

      window.addEventListener(
        'scroll',
        () => {
          const maxScroll = Math.max(window.innerHeight, 1);
          uScroll = Math.min(Math.max(window.scrollY / maxScroll, 0), 1);
        },
        { passive: true }
      );

      function resizeCanvases() {
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        const w = Math.floor(container.clientWidth * dpr);
        const h = Math.floor(container.clientHeight * dpr);
        if (glCanvas.width !== w || glCanvas.height !== h) {
          glCanvas.width = w;
          glCanvas.height = h;
          gl.viewport(0, 0, w, h);
        }
        if (fxCanvas.width !== container.clientWidth || fxCanvas.height !== container.clientHeight) {
          fxCanvas.width = container.clientWidth;
          fxCanvas.height = container.clientHeight;
        }
      }

      window.addEventListener('resize', resizeCanvases);
      resizeCanvases();

      const fxCtx = fxCanvas.getContext('2d');
      const tStart = performance.now();

      function renderCosmos(now) {
        if (!document.hidden) {
          const elapsedSec = (now - tStart) * 0.001;
          curX += (targetX - curX) * 0.05;
          curY += (targetY - curY) * 0.05;

          if (shockActive) {
            uShock += 0.0125;
            if (uShock >= 1.0) {
              uShock = 0.0;
              shockActive = false;
            }
          }

          const continuousZoom = uZoom >= 0.99 ? Math.min(uZoom + 0.00018, 1.16) : uZoom;
          if (uZoom >= 0.99) uZoom = continuousZoom;

          gl.uniform2f(resLoc, glCanvas.width, glCanvas.height);
          gl.uniform1f(timeLoc, elapsedSec);
          gl.uniform2f(mouseLoc, curX, curY);
          gl.uniform1f(zoomLoc, uZoom);
          gl.uniform1f(scrollLoc, uScroll);
          gl.uniform1f(shockLoc, uShock);
          gl.drawArrays(gl.TRIANGLES, 0, 6);

          if (fxCtx) {
            const fw = fxCanvas.width;
            const fh = fxCanvas.height;
            const cx = fw * 0.5;
            const cy = fh * 0.5;
            const minDim = Math.min(fw, fh);
            const maxDim = Math.max(fw, fh);

            fxCtx.clearRect(0, 0, fw, fh);

            if (cometBurstProgress < 1.0) {
              cometBurstProgress = Math.min(cometBurstProgress + 0.011, 1.0);
              const easeOut = 1 - Math.pow(1 - cometBurstProgress, 3);
              const tailFactor = Math.max(0, 1 - cometBurstProgress * 1.15);

              fxCtx.save();
              fxCtx.globalCompositeOperation = 'lighter';
              for (const c of comets) {
                const rNorm = c.baseDist * (0.25 + easeOut * 1.15);
                const rPx = rNorm * maxDim * 0.65;
                const x = cx + Math.cos(c.angle) * rPx;
                const y = cy + Math.sin(c.angle) * rPx;

                const tailLen = tailFactor * (26 + c.speed * 58);
                const tx = x - Math.cos(c.angle) * tailLen;
                const ty = y - Math.sin(c.angle) * tailLen;

                const alpha = (1 - cometBurstProgress * 0.65) * 0.9;
                if (tailLen > 1.5) {
                  const grad = fxCtx.createLinearGradient(tx, ty, x, y);
                  grad.addColorStop(0, `hsla(${c.hue}, 100%, 50%, 0)`);
                  grad.addColorStop(1, `hsla(${c.hue}, 100%, 65%, ${alpha})`);
                  fxCtx.strokeStyle = grad;
                  fxCtx.lineWidth = c.size * 1.4;
                  fxCtx.lineCap = 'round';
                  fxCtx.beginPath();
                  fxCtx.moveTo(tx, ty);
                  fxCtx.lineTo(x, y);
                  fxCtx.stroke();
                }

                fxCtx.fillStyle = `rgba(224, 250, 255, ${alpha})`;
                fxCtx.beginPath();
                fxCtx.arc(x, y, c.size * 0.9, 0, Math.PI * 2);
                fxCtx.fill();
              }
              fxCtx.restore();
            }

            if (hudOpacity > 0.005) {
              fxCtx.save();
              const ringRadii = [minDim * 0.31, minDim * 0.43, minDim * 0.56];
              ringRadii.forEach((rad, idx) => {
                fxCtx.strokeStyle =
                  idx === 1
                    ? `rgba(251, 191, 36, ${hudOpacity * 0.16})`
                    : `rgba(0, 229, 255, ${hudOpacity * 0.22})`;
                fxCtx.lineWidth = 1;
                fxCtx.beginPath();
                fxCtx.ellipse(cx, cy, rad * 1.18, rad * 0.92, 0, 0, Math.PI * 2);
                fxCtx.stroke();

                const nodeAngle = elapsedSec * (0.18 - idx * 0.04) + idx * 2.1;
                const nx = cx + Math.cos(nodeAngle) * rad * 1.18;
                const ny = cy + Math.sin(nodeAngle) * rad * 0.92;
                fxCtx.fillStyle =
                  idx === 1
                    ? `rgba(251, 191, 36, ${hudOpacity * 0.85})`
                    : `rgba(0, 229, 255, ${hudOpacity * 0.85})`;
                fxCtx.beginPath();
                fxCtx.arc(nx, ny, 2.2, 0, Math.PI * 2);
                fxCtx.fill();
              });
              fxCtx.restore();
            }
          }
        }
        requestAnimationFrame(renderCosmos);
      }

      requestAnimationFrame(renderCosmos);
    }
  }

  // ------------------------------------------------------------------
  // 5. HYPER-WARP TUNNEL -> SINGULARITY FLASH -> GARGANTUA ZOOM-IN
  // ------------------------------------------------------------------
  let warpRaf = null;
  let warpCompleted = false;

  function completeWarpSequence(skipFlash = false) {
    if (warpCompleted) return;
    warpCompleted = true;

    if (warpRaf) cancelAnimationFrame(warpRaf);

    const launchGargantua = () => {
      if (warpFlash) warpFlash.classList.remove('is-active');
      if (warpGate) {
        warpGate.classList.remove('is-flashing');
        warpGate.classList.add('is-releasing');
      }

      triggerGargantuaWave(false);
      cometBurstProgress = 0.0;

      const zoomStart = performance.now();
      function animateZoom(now) {
        const p = Math.min((now - zoomStart) / 1450, 1);
        uZoom = 1 - Math.pow(1 - p, 3);
        if (p < 1) requestAnimationFrame(animateZoom);
      }
      requestAnimationFrame(animateZoom);

      setTimeout(() => {
        document.body.classList.remove('warp-lock');
        document.body.classList.remove('wormhole-active');
        setTimeout(decodeHeroTypography, 180);

        setTimeout(() => {
          const hudStart = performance.now();
          function fadeHud(now) {
            const hp = Math.min((now - hudStart) / 1200, 1);
            hudOpacity = hp;
            if (hp < 1) requestAnimationFrame(fadeHud);
          }
          requestAnimationFrame(fadeHud);
        }, 900);
      }, 1250);
    };

    if (skipFlash) {
      launchGargantua();
      return;
    }

    if (warpGate) warpGate.classList.add('is-flashing');
    if (warpFlash) warpFlash.classList.add('is-active');
    setTimeout(launchGargantua, 360);
  }

  function runHyperWarp() {
    if (!warpGate || !warpCanvas) {
      uZoom = 1.0;
      hudOpacity = 1.0;
      decodeHeroTypography();
      return;
    }

    warpCompleted = false;
    uZoom = 0.0;
    hudOpacity = 0.0;
    cometBurstProgress = 1.0;
    document.body.classList.add('warp-lock');
    warpGate.classList.remove('is-releasing', 'is-flashing');
    if (warpFlash) warpFlash.classList.remove('is-active');

    const ctx = warpCanvas.getContext('2d');
    const beams = Array.from({ length: 240 }, () => ({
      x: (Math.random() - 0.5) * 2400,
      y: (Math.random() - 0.5) * 2400,
      z: Math.random() * 1600 + 60,
      isGold: Math.random() > 0.62,
      thickness: 1.2 + Math.random() * 2.2
    }));

    const duration = 3150;
    const start = performance.now();

    function step(now) {
      if (warpCompleted) return;

      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const speed = 12 + Math.pow(progress, 2.2) * 105;

      warpCanvas.width = window.innerWidth;
      warpCanvas.height = window.innerHeight;
      const cx = warpCanvas.width / 2;
      const cy = warpCanvas.height / 2;

      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = 'rgba(3, 6, 12, 0.34)';
      ctx.fillRect(0, 0, warpCanvas.width, warpCanvas.height);

      const coreGlow = ctx.createRadialGradient(cx, cy, 4, cx, cy, 180 + progress * 140);
      coreGlow.addColorStop(0, `rgba(224, 242, 254, ${0.15 + progress * 0.45})`);
      coreGlow.addColorStop(0.45, `rgba(0, 229, 255, ${0.08 + progress * 0.22})`);
      coreGlow.addColorStop(1, 'rgba(3, 6, 12, 0)');
      ctx.fillStyle = coreGlow;
      ctx.fillRect(0, 0, warpCanvas.width, warpCanvas.height);

      ctx.globalCompositeOperation = 'lighter';
      for (const b of beams) {
        const prevZ = b.z;
        b.z -= speed;
        if (b.z <= 1) {
          b.x = (Math.random() - 0.5) * 2400;
          b.y = (Math.random() - 0.5) * 2400;
          b.z = 1600;
          continue;
        }

        const sx = cx + (b.x / b.z) * 460;
        const sy = cy + (b.y / b.z) * 460;
        const px = cx + (b.x / prevZ) * 460;
        const py = cy + (b.y / prevZ) * 460;

        const depthAlpha = Math.min(1, (1600 - b.z) / 780);
        const w = b.thickness * (0.7 + (1600 - b.z) / 520);

        ctx.strokeStyle = b.isGold
          ? `rgba(251, 191, 36, ${depthAlpha * 0.72})`
          : `rgba(0, 229, 255, ${depthAlpha * 0.78})`;
        ctx.lineWidth = w * 2.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(sx, sy);
        ctx.stroke();

        ctx.strokeStyle = `rgba(255, 255, 255, ${depthAlpha * 0.92})`;
        ctx.lineWidth = Math.max(0.9, w * 0.75);
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(sx, sy);
        ctx.stroke();
      }

      if (progress > 0.74) {
        const ringP = (progress - 0.74) / 0.26;
        const ringR = 68 + ringP * 42;
        ctx.strokeStyle = `rgba(0, 229, 255, ${0.4 + ringP * 0.6})`;
        ctx.lineWidth = 2.5 + ringP * 5.5;
        ctx.shadowColor = '#00E5FF';
        ctx.shadowBlur = 28;
        ctx.beginPath();
        ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.shadowBlur = 0;
      }

      if (warpVelocityEl) {
        warpVelocityEl.textContent = `${(progress * 0.99).toFixed(2)}c`;
      }
      if (warpBarFill) {
        warpBarFill.style.width = `${Math.round(progress * 100)}%`;
      }
      if (warpStatusEl) {
        if (progress < 0.42) {
          warpStatusEl.textContent = 'INITIALIZING RELATIVISTIC TRAJECTORY...';
        } else if (progress < 0.76) {
          warpStatusEl.textContent = 'GRAVITATIONAL LENSING DETECTED...';
        } else {
          warpStatusEl.textContent = 'BREACHING GARGANTUA EVENT HORIZON';
        }
      }

      if (progress < 1) {
        warpRaf = requestAnimationFrame(step);
      } else {
        completeWarpSequence(false);
      }
    }

    warpRaf = requestAnimationFrame(step);
  }

  warpSkipBtn?.addEventListener('click', () => {
    playCosmicHarmonic(130.8, 1.1);
    completeWarpSequence(true);
  });

  brandLink?.addEventListener('click', (e) => {
    if (window.scrollY < 120) {
      e.preventDefault();
      playCosmicHarmonic(110, 1.5);
      runHyperWarp();
    }
  });

  runHyperWarp();
})();