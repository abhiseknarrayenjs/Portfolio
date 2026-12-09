(() => {
  // 1. Scroll-Reveal Choreography via IntersectionObserver
  const revealTargets = document.querySelectorAll(
    '.section-header, .project-info-card, .terminal-window, .bento-card, .about-bio-card, .skills-card, .telemetry-card'
  );

  revealTargets.forEach((el) => el.classList.add('reveal'));

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  revealTargets.forEach((el) => revealObserver.observe(el));

  // 2. Cursor-Following Radial Spotlight on Cards
  const spotlightCards = document.querySelectorAll(
    '.project-info-card, .bento-card, .about-bio-card, .skills-card, .telemetry-card'
  );

  spotlightCards.forEach((card) => {
    card.classList.add('spotlight-card');
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
      card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
    });
  });

  // 3. Active Scroll-Spy Highlighting in Top Navbar
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-links a');

  const spyObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('id');
          navLinks.forEach((link) => {
            link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
          });
        }
      });
    },
    { rootMargin: '-35% 0px -55% 0px' }
  );

  sections.forEach((sec) => spyObserver.observe(sec));
})();