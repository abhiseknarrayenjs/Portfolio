(() => {
  // Skip initialization on touch-only devices
  if (window.matchMedia('(pointer: coarse)').matches) return;

  // Build cursor DOM elements dynamically
  const core = document.createElement('div');
  core.className = 'orbital-cursor-core';

  const ring = document.createElement('div');
  ring.className = 'orbital-cursor-ring';
  ring.innerHTML = `
    <div class="orbital-satellites">
      <span class="sat-amber"></span>
      <span class="sat-cyan"></span>
    </div>
  `;

  document.body.appendChild(core);
  document.body.appendChild(ring);

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let ringX = mouseX;
  let ringY = mouseY;
  let hasMoved = false;

  // Track exact pointer position
  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;

    if (!hasMoved) {
      hasMoved = true;
      ringX = mouseX;
      ringY = mouseY;
      document.body.classList.add('cursor-active');
    }

    // Core dot follows with zero lag for crisp clicking
    core.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
  }, { passive: true });

  // Hide cleanly when leaving the browser viewport
  document.addEventListener('mouseleave', () => {
    document.body.classList.remove('cursor-active');
    hasMoved = false;
  });

  // Tactile click compression
  document.addEventListener('mousedown', () => {
    document.body.classList.add('cursor-pressed');
  });

  document.addEventListener('mouseup', () => {
    document.body.classList.remove('cursor-pressed');
  });

  // Expand ring when hovering interactive controls
  const interactiveSelector = 'a, button, input, .cmd-chip, .term-btn, .bento-card, [role="button"]';

  document.addEventListener('mouseover', (e) => {
    if (e.target.closest(interactiveSelector)) {
      document.body.classList.add('cursor-hover');
    }
  });

  document.addEventListener('mouseout', (e) => {
    if (e.target.closest(interactiveSelector)) {
      document.body.classList.remove('cursor-hover');
    }
  });

  // Smooth spring-lag animation loop for the outer orbital ring
  function animateRing() {
    ringX += (mouseX - ringX) * 0.16;
    ringY += (mouseY - ringY) * 0.16;

    ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
    requestAnimationFrame(animateRing);
  }

  requestAnimationFrame(animateRing);
})();