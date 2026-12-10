(() => {
  const container = document.getElementById('cosmos-canvas');
  if (!container) return;

  // Clear any legacy canvas inside #cosmos-canvas
  container.innerHTML = '';

  const canvas = document.createElement('canvas');
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.display = 'block';
  canvas.style.pointerEvents = 'none';
  container.appendChild(canvas);

  const gl =
    canvas.getContext('webgl', { antialias: true, alpha: false }) ||
    canvas.getContext('experimental-webgl');

  if (!gl) return;

  const vertexShaderSource = `
    attribute vec2 a_position;
    void main() {
      gl_Position = vec4(a_position, 0.0, 1.0);
    }
  `;

  const fragmentShaderSource = `
    precision highp float;

    uniform vec2 u_resolution;
    uniform float u_time;
    uniform vec2 u_mouse;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }

    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      float a = hash(i);
      float b = hash(i + vec2(1.0, 0.0));
      float c = hash(i + vec2(0.0, 1.0));
      float d = hash(i + vec2(1.0, 1.0));
      return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
    }

    float fbm(vec2 p) {
      float v = 0.0;
      float amp = 0.5;
      for (int i = 0; i < 4; i++) {
        v += amp * noise(p);
        p *= 2.04;
        amp *= 0.5;
      }
      return v;
    }

    vec4 sampleAccretionDisk(vec3 hitPos, vec3 rayDir) {
      float r = length(hitPos.xz);
      float innerR = 1.38;
      float outerR = 5.4;
      if (r < innerR || r > outerR) return vec4(0.0);

      float radialNorm = (r - innerR) / (outerR - innerR);
      float angle = atan(hitPos.z, hitPos.x);

      // Keplerian differential orbital velocity
      float speed = 1.65 / pow(r, 1.35);
      float rotAngle = angle + u_time * speed;

      // Concentric relativistic plasma striations
      float rings = sin(r * 18.0 + fbm(vec2(r * 3.0, rotAngle * 2.0)) * 3.5) * 0.5 + 0.5;
      float fineRings = sin(r * 46.0 - u_time * 1.2) * 0.5 + 0.5;
      float swirl = fbm(vec2(r * 2.4 - u_time * 0.25, rotAngle * 3.0));

      float density = mix(rings, fineRings, 0.35) * 0.65 + swirl * 0.55;
      float edgeFade = smoothstep(0.0, 0.08, radialNorm) * (1.0 - smoothstep(0.55, 1.0, radialNorm));
      density *= edgeFade;

      // Relativistic Doppler beaming (approaching left side shifts bright amber-gold)
      vec3 tangentVel = normalize(vec3(hitPos.z, 0.0, -hitPos.x));
      float doppler = dot(tangentVel, -rayDir);
      float beaming = clamp(1.0 + doppler * 0.68, 0.42, 1.85);

      vec3 innerHot = vec3(1.0, 0.96, 0.88);
      vec3 midSand = vec3(0.84, 0.76, 0.64);
      vec3 outerDust = vec3(0.52, 0.46, 0.39);
      vec3 dopplerGold = vec3(1.0, 0.76, 0.24);

      vec3 baseCol = mix(innerHot, midSand, smoothstep(0.0, 0.45, radialNorm));
      baseCol = mix(baseCol, outerDust, smoothstep(0.45, 1.0, radialNorm));
      baseCol = mix(baseCol, dopplerGold, clamp(doppler * 0.65, 0.0, 0.72));

      vec3 finalCol = baseCol * density * beaming * 1.35;
      float alpha = clamp(density * 0.92, 0.0, 0.96);
      return vec4(finalCol, alpha);
    }

    void main() {
      vec2 uv = (gl_FragCoord.xy - 0.5 * u_resolution.xy) / u_resolution.y;

      // Smooth camera orbit & inclination controlled by cursor + gentle drift
      float yaw = (u_mouse.x - 0.5) * 1.15 + sin(u_time * 0.12) * 0.12;
      float pitch = mix(0.11, 0.62, u_mouse.y);
      float camDist = 7.2;

      vec3 camPos = vec3(
        camDist * cos(pitch) * sin(yaw),
        camDist * sin(pitch),
        camDist * cos(pitch) * cos(yaw)
      );

      vec3 target = vec3(0.0, -0.05, 0.0);
      vec3 forward = normalize(target - camPos);
      vec3 right = normalize(cross(forward, vec3(0.0, 1.0, 0.0)));
      vec3 up = cross(right, forward);

      vec3 rayPos = camPos;
      vec3 rayDir = normalize(forward + uv.x * right * 1.15 + uv.y * up * 1.15);

      vec3 accumColor = vec3(0.012, 0.015, 0.024); // Deep space backdrop
      float accumAlpha = 0.0;
      bool hitHorizon = false;
      float minRadius = 100.0;

      // Schwarzschild null geodesic ray-marching (Rs = 1.0, M = 0.5)
      for (int i = 0; i < 115; i++) {
        float r = length(rayPos);
        minRadius = min(minRadius, r);

        if (r < 1.0) {
          hitHorizon = true;
          break;
        }
        if (r > 16.0 || accumAlpha > 0.98) {
          break;
        }

        // Exact relativistic photon deflection: a = -1.5 * Rs * |p x d|^2 / r^5 * p
        vec3 angMom = cross(rayPos, rayDir);
        float h2 = dot(angMom, angMom);
        vec3 accel = -1.5 * h2 * rayPos / pow(r, 5.0);

        float dt = max(0.075, r * 0.072);
        vec3 nextDir = normalize(rayDir + accel * dt);
        vec3 nextPos = rayPos + nextDir * dt;

        // Detect crossing through the equatorial accretion disk (y = 0)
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

      // Subtle photon-sphere rim highlight around the event horizon shadow
      if (!hitHorizon) {
        float photonRing = exp(-abs(minRadius - 1.03) * 28.0) * 0.45;
        accumColor += vec3(1.0, 0.92, 0.78) * photonRing * (1.0 - accumAlpha * 0.6);
      }

      // Vignette so hero typography remains crisp and readable
      vec2 screenUV = gl_FragCoord.xy / u_resolution.xy;
      float vignette = smoothstep(1.15, 0.35, length(screenUV - 0.5));
      accumColor *= mix(0.68, 1.05, vignette);

      // Tone mapping
      accumColor = accumColor / (1.0 + accumColor * 0.35);
      gl_FragColor = vec4(pow(max(accumColor, 0.0), vec3(0.92)), 1.0);
    }
  `;

  function compileShader(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error('Gargantua shader error:', gl.getShaderInfoLog(shader));
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  }

  const vs = compileShader(gl.VERTEX_SHADER, vertexShaderSource);
  const fs = compileShader(gl.FRAGMENT_SHADER, fragmentShaderSource);
  if (!vs || !fs) return;

  const program = gl.createProgram();
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;

  gl.useProgram(program);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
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

  let targetMouseX = 0.45;
  let targetMouseY = 0.22;
  let currentMouseX = targetMouseX;
  let currentMouseY = targetMouseY;

  window.addEventListener('pointermove', (e) => {
    targetMouseX = e.clientX / Math.max(window.innerWidth, 1);
    targetMouseY = 1.0 - e.clientY / Math.max(window.innerHeight, 1);
  });

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const width = Math.floor(container.clientWidth * dpr);
    const height = Math.floor(container.clientHeight * dpr);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    }
  }

  window.addEventListener('resize', resize);
  resize();

  const startTime = performance.now();

  function render(now) {
    if (!document.hidden) {
      currentMouseX += (targetMouseX - currentMouseX) * 0.05;
      currentMouseY += (targetMouseY - currentMouseY) * 0.05;

      gl.uniform2f(resLoc, canvas.width, canvas.height);
      gl.uniform1f(timeLoc, (now - startTime) * 0.001);
      gl.uniform2f(mouseLoc, currentMouseX, currentMouseY);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }
    requestAnimationFrame(render);
  }

  requestAnimationFrame(render);
})();