(() => {
  // Optional: Set to '/api/jarvis' after deploying a Vercel Serverless Function for open-world LLM fallback
const LIVE_LLM_ENDPOINT = '/api/jarvis';
  const PROFILE = {
    name: 'Abhisek Narrayen J.S.',
    github: 'https://github.com/abhiseknarrayenjs',
    linkedin: 'https://www.linkedin.com/in/abhisek-narrayen-js-372994425/',
    email: 'abhiseknarrayenjs@gmail.com'
  };

  // =========================================================================
  // JARVIS TRAINING DATASET (Add or edit entries anytime to train Jarvis)
  // =========================================================================
  const KNOWLEDGE_BASE = [
    {
      id: 'identity',
      tags: ['who', 'abhisek', 'introduce', 'introduction', 'about', 'person', 'background', 'bio', 'profile', 'tell', 'everything'],
      weight: 1.0,
      answer:
        '<strong>Abhisek Narrayen J.S.</strong> is an 18-year-old first-year B.Tech student in <strong>Artificial Intelligence &amp; Data Science</strong> at College of Engineering Karunagappally (KTU), based in Thiruvananthapuram, Kerala. He combines creative web engineering (JavaScript, Node.js, Python, p5.js, Web Audio/Speech APIs) with active campus tech leadership at <strong>TinkerHub CEK</strong>, <strong>IIC</strong>, and <strong>ARCEK</strong>.',
      speech:
        'Abhisek Narrayen J S is an 18-year-old first-year B Tech Artificial Intelligence and Data Science student at College of Engineering Karunagappally. He builds interactive web tools and leads first-year tech initiatives at TinkerHub CEK, IIC, and ARCEK.',
      actions: [
        { label: 'GitHub ↗', href: PROFILE.github },
        { label: 'LinkedIn ↗', href: PROFILE.linkedin },
        { label: 'Jump to About', jump: '#about' }
      ]
    },
    {
      id: 'current_status',
      tags: ['doing', 'currently', 'working', 'job', 'employed', 'status', 'now', 'present', 'available', 'internship', 'intern', 'open', 'free'],
      weight: 1.25,
      answer:
        'Abhisek is <strong>not currently in a full-time corporate job</strong>—he is a full-time first-year B.Tech AI &amp; Data Science student at CEK (2026–Present) while serving as <strong>First-Year Coordinator at TinkerHub CEKnpy</strong>. He is actively <strong>open to technical internships, collaborative builds, and project opportunities</strong> in AI, Data Science, and web development.',
      speech:
        'Abhisek is currently a full-time first-year B Tech student in AI and Data Science at College of Engineering Karunagappally, and First-Year Coordinator at TinkerHub CEK. He is not in a full-time job and is actively open to technical internships and project opportunities.',
      actions: [
        { label: 'Email Abhisek ↗', href: `mailto:${PROFILE.email}` },
        { label: 'LinkedIn ↗', href: PROFILE.linkedin }
      ]
    },
    {
      id: 'hire_pitch',
      tags: ['hire', 'hiring', 'good', 'candidate', 'recruit', 'recruiter', 'why', 'strength', 'strengths', 'value', 'worth', 'fit', 'pitch', 'elevator'],
      weight: 1.3,
      answer:
        '<strong>Why hire Abhisek?</strong> Three reasons stand out for a first-year engineer:<br>1. <strong>Execution over theory:</strong> He already ships working developer tools like <em>HitGub</em> and interactive browser systems.<br>2. <strong>Verified AI foundations:</strong> Certified in <em>Google AI Essentials</em> and <em>Google Prompting Essentials</em>.<br>3. <strong>Proven leadership:</strong> Trusted across three campus bodies (TinkerHub, IIC, ARCEK) to mobilize peers and run workshops.',
      speech:
        'Here is why Abhisek is a strong hire: first, he ships working software like HitGub rather than sticking only to theory; second, he holds verified Google AI and Prompting Essentials certifications; and third, he already leads first-year tech and innovation initiatives across three campus organizations.',
      actions: [
        { label: 'Download Resume', jump: '#about' },
        { label: 'Contact Directly ↗', href: `mailto:${PROFILE.email}` }
      ]
    },
    {
      id: 'leadership',
      tags: ['leader', 'leadership', 'qualities', 'tinkerhub', 'arcek', 'iic', 'community', 'team', 'manage', 'coordinate', 'coordinator', 'representative', 'mentor'],
      weight: 1.25,
      answer:
        'Abhisek demonstrates <strong>high-ownership, peer-first leadership</strong> across three concurrent roles:<br>• <strong>First-Year Coordinator, TinkerHub CEKnpy:</strong> Connects his cohort with mentorship, peer-learning circles, and cross-disciplinary tech &amp; innovation programs.<br>• <strong>First-Year Representative, IIC:</strong> Drives early-stage ideation and entrepreneurship programs.<br>• <strong>First-Year Representative, ARCEK:</strong> Facilitates campus-wide technical collaboration.',
      speech:
        'Abhisek practices peer-first, action-oriented leadership across three roles: First-Year Coordinator at TinkerHub CEK, and First-Year Representative for both the Institution\'s Innovation Council and the ARCEK Community, where he organizes workshops, mentorship circles, and innovation programs.',
      actions: [
        { label: 'View Leadership Grid', jump: '#leadership' },
        { label: 'LinkedIn ↗', href: PROFILE.linkedin }
      ]
    },
    
 {
    id: 'hitgub',
    tags: [
      'hitgub',
      'hit-gub',
      'this build',
      'build',
      'pre-push',
      'hook',
      'containment',
      'hostage',
      'gauntlet',
      'useless',
      'workflow',
      'architecture',
      'captcha',
      'penance'
    ],
    weight: 1.6,
    answer: `
      <strong>HitGub — Pre-Push Containment Engine</strong><br><br>
      <strong>Project Description:</strong> A chaotic Git pre-push hook that intercepts your normal terminal push, holds your codebase hostage, and triggers a full-screen emergency containment lockdown in your browser. Developers must complete a series of high-stress security trials and compliance tests before their code is permitted into production.<br><br>
      <strong>The Problem (that doesn't exist):</strong> Pushing code to GitHub is too calm, peaceful, and uneventful. Developers are not forced to suffer through synthetic emergencies, prove their humanity through distorted CAPTCHAs, or publicly repent for their messy coding sins before uploading files.<br><br>
      <strong>The Solution (that nobody asked for):</strong> A hostile gatekeeper that sounds an oscillating siren, flashes emergency strobe red across the viewport, and runs a 5-step containment workflow: <strong>1)</strong> <code>git push</code> triggers <code>.git/hooks/pre-push</code> and freezes the terminal; <strong>2)</strong> a <code>server.js</code> / Python backend scans staged diffs and launches the Hostage UI; <strong>3)</strong> the developer clears the <strong>4-Stage Browser Gauntlet</strong> (5-Click Bypass, Number Cipher math, Threat CAPTCHA, and 3x Apology Penance Protocol); and <strong>4)</strong> the <strong>Final Verdict Engine</strong> either shames real syntax bugs via <code>POST /abort</code> (exit <code>1</code>) or reveals there were zero errors via <code>POST /resume</code> (exit <code>0</code>).<br><br>
      <strong>Technical Stack:</strong> JavaScript, HTML5, CSS3, Python &bull; Node.js standard modules (<code>http</code>, <code>fs</code>, <code>child_process</code>, <code>path</code>), Web Audio API, Web Speech API &bull; Git Pre-push Hooks, VS Code / Antigravity IDE, Google Chrome.
    `,
    speech:
      'HitGub is a chaotic Git pre-push hook that intercepts your terminal push, holds your codebase hostage, and triggers a full-screen emergency containment lockdown in your browser. Because pushing code to GitHub is far too calm and peaceful, HitGub sounds an oscillating siren, flashes strobe red, and forces you through a four-stage browser gauntlet: a five-click panic bypass, sequence math cipher, distorted threat CAPTCHA, and a three-times apology typing ritual—before the verdict engine either shames real syntax bugs or reveals there were no errors in the first place. It is built with JavaScript, HTML5, CSS3, Python, Node.js core modules, and the Web Audio and Web Speech APIs.',
    actions: [
      { label: 'Live Demo (Vercel) ↗', href: 'https://hit-gub.vercel.app/' },
      { label: 'Try Sandbox Below', jump: '#work' }
    ]
  },
    {
      id: 'tech_stack',
      tags: ['skill', 'skills', 'stack', 'tech', 'technology', 'languages', 'programming', 'code', 'coding', 'python', 'javascript', 'node', 'p5', 'tools'],
      weight: 1.15,
      answer:
        '<strong>Technical Stack:</strong> Python, JavaScript, Node.js, HTML5, CSS3, <code>p5.js</code>, REST APIs, <strong>Web Audio API</strong>, and <strong>Web Speech API</strong>, alongside Generative AI, Prompt Engineering, Data Preprocessing, Git/GitHub, VS Code, Google Colab, Vercel, and Figma.',
      speech:
        'Abhisek\'s technical stack spans Python, JavaScript, Node JS, HTML5, CSS3, p5 JS, REST APIs, and browser Web Audio and Speech APIs, paired with Generative AI, Prompt Engineering, Git, GitHub, Vercel, and Figma.',
      actions: [
        { label: 'Explore Stack', jump: '#about' },
        { label: 'GitHub ↗', href: PROFILE.github }
      ]
    },
    {
      id: 'education_certs',
      tags: ['education', 'college', 'university', 'school', 'study', 'studying', 'degree', 'btech', 'ktu', 'cek', 'sarvodaya', 'marks', 'percentage', 'cert', 'certificate', 'certifications', 'google', 'coursera'],
      weight: 1.15,
      answer:
        '<strong>Education:</strong> B.Tech in Artificial Intelligence &amp; Data Science at <strong>College of Engineering Karunagappally (KTU)</strong> (2026–Present), following <strong>Sarvodaya Vidyalaya</strong> (Class XII ISC: 83%, Class X ICSE: 85.6%).<br><strong>Verified Certifications:</strong> <em>Google AI Essentials</em> (ID: <code>DYA3B86V3ZQY</code>) and <em>Google Prompting Essentials Specialization</em> (ID: <code>LHYKMO5Q5NES</code>).',
      speech:
        'Abhisek is pursuing his B Tech in Artificial Intelligence and Data Science at College of Engineering Karunagappally under KTU, after graduating from Sarvodaya Vidyalaya. He also holds verified Google AI Essentials and Google Prompting Essentials certifications.',
      actions: [
        { label: 'View Credentials', jump: '#leadership' }
      ]
    },
    {
      id: 'personal_interests',
      tags: ['hobby', 'hobbies', 'interest', 'interests', 'free', 'time', 'fun', 'fact', 'astrophysics', 'space', 'hardware', 'scrap', 'football', 'cook', 'cooking', 'speak', 'spoken'],
      weight: 1.1,
      answer:
        'Beyond software, Abhisek is passionate about <strong>astrophysics &amp; orbital mechanics</strong> (which inspired the live gravity simulation behind this portfolio), <strong>hardware tinkering &amp; building prototypes from scrap</strong>, playing <strong>football</strong>, and <strong>cooking</strong>. He also speaks four languages: <strong>English, Malayalam, Tamil, and Hindi</strong>.',
      speech:
        'Beyond coding, Abhisek is deeply interested in astrophysics and orbital mechanics, hardware tinkering and building things from scrap, football, and cooking. He also speaks English, Malayalam, Tamil, and Hindi.',
      actions: [
        { label: 'Trigger Gravity Pulse', triggerPulse: true }
      ]
    },
    {
      id: 'contact',
      tags: ['contact', 'email', 'mail', 'reach', 'connect', 'social', 'github', 'linkedin', 'message', 'where', 'location', 'kerala', 'thiruvananthapuram'],
      weight: 1.2,
      answer:
        `Based in <strong>Thiruvananthapuram, Kerala</strong>. You can reach Abhisek directly at <strong>${PROFILE.email}</strong> or connect via GitHub and LinkedIn below.`,
      speech:
        'Abhisek is based in Thiruvananthapuram, Kerala. You can reach him by email at abhiseknarrayenjs at gmail dot com, or connect via GitHub and LinkedIn.',
      actions: [
        { label: 'Copy Email', copyEmail: true },
        { label: 'Send Email ↗', href: `mailto:${PROFILE.email}` },
        { label: 'GitHub ↗', href: PROFILE.github },
        { label: 'LinkedIn ↗', href: PROFILE.linkedin }
      ]
    },
    {
      id: 'jarvis_meta',
      tags: ['jarvis', 'you', 'yourself', 'how', 'made', 'assistant', 'ai', 'voice', 'audio'],
      weight: 1.15,
      answer:
        'I am <strong>J.A.R.V.I.S. v2.5</strong>, an interactive portfolio intelligence HUD engineered by Abhisek using pure JavaScript, the browser <strong>Web Speech API</strong> for voice recognition/synthesis, and the <strong>Web Audio API</strong> for procedural sci-fi sound design—with zero external audio files.',
      speech:
        'I am Jarvis, an interactive portfolio assistant built by Abhisek using pure JavaScript, the browser Web Speech API for voice, and the Web Audio API for procedural sound synthesis.'
    },
    {
      id: 'gravity_pulse',
      tags: ['pulse', 'gravity', 'wave', 'black', 'hole', 'cosmos', 'star', 'stars', 'orbit'],
      weight: 1.3,
      answer:
        '<strong>Triple gravitational wave burst deployed</strong> across the Keplerian orbital simulation. Watch the accretion particles accelerate.',
      speech: 'Triple gravitational wave burst deployed across the orbital simulation.',
      actions: [{ label: 'Fire Another Pulse', triggerPulse: true }]
    }
  ];

  // Synonym map so natural visitor phrasing matches trained intents
  const SYNONYMS = {
    employed: 'working',
    work: 'working',
    career: 'hire',
    employ: 'hire',
    talented: 'good',
    qualities: 'leadership',
    lead: 'leadership',
    leading: 'leadership',
    student: 'education',
    studies: 'education',
    courses: 'education',
    built: 'hitgub',
    creation: 'hitgub',
    creations: 'hitgub',
    space: 'astrophysics',
    universe: 'astrophysics',
    speak: 'languages',
    talk: 'about',
    tell: 'about',
    explain: 'about'
  };

  // =========================================================================
  // PROCEDURAL SCI-FI SYNTHESIZER (WEB AUDIO API)
  // =========================================================================
  class JarvisAudio {
    constructor() {
      this.ctx = null;
      this.muted = false;
    }

    init() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
    }

    playTone(freqStart, freqEnd, duration, type = 'sine', volume = 0.08) {
      if (this.muted) return;
      this.init();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, now);
      osc.frequency.exponentialRampToValueAtTime(freqEnd, now + duration);

      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + duration);
    }

    playBoot() {
      this.playTone(320, 640, 0.16, 'sine', 0.07);
      setTimeout(() => this.playTone(640, 960, 0.18, 'triangle', 0.06), 110);
    }

    playListen() {
      this.playTone(520, 780, 0.14, 'sine', 0.08);
    }

    playConfirm() {
      this.playTone(440, 660, 0.12, 'triangle', 0.06);
    }
  }

  const audio = new JarvisAudio();

  // DOM References
  const overlay = document.getElementById('jarvis-overlay');
  const triggerBtn = document.getElementById('jarvis-trigger');
  const closeBtn = document.getElementById('jarvis-close-btn');
  const muteBtn = document.getElementById('jarvis-mute-btn');
  const orb = document.getElementById('jarvis-orb');
  const statusEl = document.getElementById('jarvis-status');
  const responseEl = document.getElementById('jarvis-response');
  const actionSlot = document.getElementById('jarvis-action-slot');
  const form = document.getElementById('jarvis-form');
  const input = document.getElementById('jarvis-input');
  const micBtn = document.getElementById('jarvis-mic-btn');
  const chips = document.querySelectorAll('.cmd-chip');

  // Speech Synthesis
  function speak(plainText) {
    if (audio.muted || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(plainText);
    utterance.rate = 1.04;
    utterance.pitch = 0.96;

    const voices = window.speechSynthesis.getVoices();
    const preferred = voices.find(
      (v) =>
        v.lang.startsWith('en') &&
        (v.name.includes('Daniel') || v.name.includes('Google UK English Male') || v.name.includes('Natural'))
    );
    if (preferred) utterance.voice = preferred;

    utterance.onstart = () => {
      orb.classList.add('speaking');
      statusEl.textContent = 'JARVIS SPEAKING...';
    };
    utterance.onend = () => {
      orb.classList.remove('speaking');
      statusEl.textContent = 'SYSTEM READY — AWAITING INPUT';
    };

    window.speechSynthesis.speak(utterance);
  }

  // Speech Recognition
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  let recognition = null;
  let isListening = false;

  if (SpeechRecognition) {
    recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      isListening = true;
      micBtn.classList.add('active');
      orb.classList.add('listening');
      statusEl.textContent = 'LISTENING FOR VOICE COMMAND...';
    };

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      input.value = transcript;
      handleCommand(transcript);
    };

    recognition.onerror = () => {
      statusEl.textContent = 'VOICE CAPTURE INTERRUPTED — TYPE BELOW OR RETRY MIC';
    };

    recognition.onend = () => {
      isListening = false;
      micBtn.classList.remove('active');
      orb.classList.remove('listening');
      if (!orb.classList.contains('speaking')) {
        statusEl.textContent = 'SYSTEM READY — AWAITING INPUT';
      }
    };
  } else {
    micBtn.title = 'Voice input not supported in this browser';
    micBtn.style.opacity = '0.45';
  }

  function openJarvis() {
    overlay.classList.add('active');
    overlay.setAttribute('aria-hidden', 'false');
    audio.playBoot();
    setTimeout(() => input.focus(), 120);
  }

  function closeJarvis() {
    overlay.classList.remove('active');
    overlay.setAttribute('aria-hidden', 'true');
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    if (recognition && isListening) recognition.stop();
    orb.classList.remove('speaking', 'listening');
  }

  function fireGravityTriplePulse() {
    const pulseBtn = document.getElementById('pulse-btn');
    if (!pulseBtn) return;
    pulseBtn.click();
    setTimeout(() => pulseBtn.click(), 220);
    setTimeout(() => pulseBtn.click(), 440);
  }

  function renderResponse(htmlText, speechText, actions = []) {
    audio.playConfirm();
    responseEl.innerHTML = htmlText;
    actionSlot.innerHTML = '';

    actions.forEach((act) => {
      if (act.href) {
        const a = document.createElement('a');
        a.href = act.href;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.className = 'hud-link-btn';
        a.textContent = act.label;
        actionSlot.appendChild(a);
      } else {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'hud-link-btn';
        btn.textContent = act.label;
        btn.addEventListener('click', () => {
          if (act.jump) {
            closeJarvis();
            location.hash = act.jump;
          } else if (act.copyEmail) {
            navigator.clipboard?.writeText(PROFILE.email);
            statusEl.textContent = 'EMAIL COPIED TO CLIPBOARD';
          } else if (act.triggerPulse) {
            fireGravityTriplePulse();
          }
        });
        actionSlot.appendChild(btn);
      }
    });

    speak(speechText);
  }

  // =========================================================================
  // SEMANTIC INTENT SCORER
  // =========================================================================
  function tokenize(text) {
    const rawTokens = text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter(Boolean);

    const expanded = new Set(rawTokens);
    rawTokens.forEach((tok) => {
      if (SYNONYMS[tok]) expanded.add(SYNONYMS[tok]);
    });
    return Array.from(expanded);
  }

  function findBestMatch(query) {
    const tokens = tokenize(query);
    if (tokens.length === 0) return null;

    let bestEntry = null;
    let highestScore = 0;

    for (const entry of KNOWLEDGE_BASE) {
      let matches = 0;
      for (const tok of tokens) {
        if (entry.tags.includes(tok)) {
          matches += 1;
        }
      }
      if (matches > 0) {
        const score = matches * entry.weight;
        if (score > highestScore) {
          highestScore = score;
          bestEntry = entry;
        }
      }
    }

    return bestEntry;
  }

  async function handleCommand(raw) {
    const cleaned = raw.trim();
    if (!cleaned) return;

    // 1. Check Trained Knowledge Base first
    const match = findBestMatch(cleaned);
    if (match) {
      if (match.id === 'gravity_pulse') fireGravityTriplePulse();
      renderResponse(match.answer, match.speech, match.actions || []);
      return;
    }

   // 2. Optional Tier-2 Live LLM Serverless Bridge (when configured)
    if (LIVE_LLM_ENDPOINT) {
        statusEl.textContent = 'QUERYING NEURAL RELAY...';
        try {
            const res = await fetch(LIVE_LLM_ENDPOINT, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ query: cleaned })
            });
            if (res.ok) {
                const data = await res.json();
                if (data?.answer) {
                    statusEl.textContent = 'ONLINE // GEMINI LINK';
                    renderResponse(
                        data.answer,
                        data.speech || data.answer.replace(/<[^>]+>/g, ''),
                        Array.isArray(data.actions) ? data.actions : []
                    );
                    return;
                }
            }
            statusEl.textContent = 'ONLINE // READY';
        } catch (err) {
            statusEl.textContent = 'ONLINE // READY';
            console.warn('LLM bridge unavailable, using local fallback.', err);
        }
    }

    // 3. Intelligent Conversational Fallback for Open-Ended Questions
    renderResponse(
      `I don't have a specific module trained on <em>"${cleaned}"</em> yet—but I can brief you on <strong>who Abhisek is</strong>, <strong>whether he's currently working</strong>, <strong>why you should hire him</strong>, his <strong>leadership qualities</strong>, or <strong>HitGub</strong>.`,
      'I am not trained on that specific question yet, but ask me who Abhisek is, whether he is currently working, why you should hire him, or about his leadership qualities.',
      [
        { label: 'Why Hire Abhisek?', href: null, jump: '#about' },
        { label: 'Email Abhisek Directly ↗', href: `mailto:${PROFILE.email}` }
      ]
    );
  }

  // Event Bindings
  triggerBtn?.addEventListener('click', openJarvis);
  closeBtn?.addEventListener('click', closeJarvis);

  overlay?.addEventListener('click', (e) => {
    if (e.target === overlay) closeJarvis();
  });

  muteBtn?.addEventListener('click', () => {
    audio.muted = !audio.muted;
    muteBtn.textContent = audio.muted ? 'SFX: OFF' : 'SFX: ON';
    if (audio.muted && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      orb.classList.remove('speaking');
    }
  });

  micBtn?.addEventListener('click', () => {
    if (!recognition) {
      statusEl.textContent = 'VOICE INPUT UNAVAILABLE IN THIS BROWSER — TYPE BELOW';
      return;
    }
    audio.playListen();
    if (isListening) {
      recognition.stop();
    } else {
      recognition.start();
    }
  });

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = input.value;
    input.value = '';
    handleCommand(val);
  });

  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const cmd = chip.getAttribute('data-cmd');
      handleCommand(cmd);
    });
  });

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (overlay.classList.contains('active')) {
        closeJarvis();
      } else {
        openJarvis();
      }
    } else if (e.key === 'Escape' && overlay.classList.contains('active')) {
      closeJarvis();
    }
  });
  // Floating Dock & Contextual "Ask Jarvis" Triggers
  const fabBtn = document.getElementById('jarvis-fab');
  fabBtn?.addEventListener('click', openJarvis);

  document.querySelectorAll('[data-jarvis-ask]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const prompt = btn.getAttribute('data-jarvis-ask');
      openJarvis();
      if (prompt) handleCommand(prompt);
    });
  });

  window.askJarvis = (prompt) => {
    openJarvis();
    if (prompt) handleCommand(prompt);
  };
})();
/* ================= J.A.R.V.I.S. UNIFIED BLACK & CRIMSON CORE ================= */
(() => {
  document.querySelectorAll('.jarvis-core-stage').forEach((el) => el.remove());

  function findJarvisModal() {
    return (
      document.getElementById('jarvis-modal') ||
      document.getElementById('jarvis-overlay') ||
      document.querySelector('[id*="jarvis" i][class*="modal" i], [id*="jarvis" i][class*="overlay" i]') ||
      Array.from(document.querySelectorAll('div, section, dialog')).find((el) =>
        (el.textContent || '').includes('PORTFOLIO INTELLIGENCE')
      )
    );
  }

  function mountSingleCrimsonCore() {
    const modal = findJarvisModal();
    if (!modal) return null;

    // 1. Hide every pre-existing canvas/orb element inside the modal so no blue/amber orb remains
    modal.querySelectorAll('canvas').forEach((oldCanvas) => {
      if (oldCanvas.id !== 'jarvis-core-canvas') {
        oldCanvas.style.display = 'none';
      }
    });

    const legacyOrb = Array.from(modal.querySelectorAll('div')).find((div) => {
      const txt = (div.textContent || '').trim();
      return (
        div.children.length <= 5 &&
        (txt.includes('SYSTEM STANDBY') || txt.includes('10101')) &&
        !div.querySelector('input') &&
        !div.querySelector('button')
      );
    });

    // 2. Strip any inline cyan/blue colors on elements inside the modal
    modal.querySelectorAll('[style]').forEach((el) => {
      const s = el.getAttribute('style') || '';
      if (/00e5ff|38bdf8|0ea5e9|0284c7|cyan|rgb\(\s*0/i.test(s)) {
        el.style.color = '#FE1A52';
        if (el.style.borderColor) el.style.borderColor = 'rgba(254, 26, 82, 0.4)';
      }
    });

    const stage = document.createElement('div');
    stage.className = 'jarvis-core-stage';
    stage.innerHTML = `
      <div class="jarvis-core-ring-box">
        <canvas id="jarvis-core-canvas"></canvas>
      </div>
      <div id="jarvis-core-state" class="jarvis-core-state-tag">SYSTEM STANDBY<br>// ONLINE</div>
    `;

    if (legacyOrb && legacyOrb.parentElement) {
      legacyOrb.style.display = 'none';
      legacyOrb.parentElement.insertBefore(stage, legacyOrb);
    } else {
      const header = modal.querySelector('header, [class*="header" i]');
      if (header && header.parentElement) {
        header.parentElement.insertBefore(stage, header.nextSibling);
      } else {
        modal.prepend(stage);
      }
    }

    return document.getElementById('jarvis-core-canvas');
  }

  const canvas = mountSingleCrimsonCore();
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const stateLabel = document.getElementById('jarvis-core-state');

  function resizeCore() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.parentElement ? canvas.parentElement.clientWidth : 200;
    const h = canvas.parentElement ? canvas.parentElement.clientHeight : 164;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeCore();
  window.addEventListener('resize', resizeCore);

  const crimsonArcs = [
    { rFrac: 0.42, start: 0.2, len: 1.5, speed: 0.58, width: 1.4, alpha: 0.72 },
    { rFrac: 0.48, start: 2.3, len: 2.2, speed: -0.45, width: 1.9, alpha: 0.85 },
    { rFrac: 0.54, start: 4.0, len: 1.2, speed: 0.70, width: 1.3, alpha: 0.65 },
    { rFrac: 0.60, start: 0.7, len: 3.5, speed: -0.36, width: 2.5, alpha: 0.92 },
    { rFrac: 0.65, start: 3.0, len: 2.6, speed: 0.50, width: 2.8, alpha: 0.96 },
    { rFrac: 0.71, start: 1.4, len: 1.7, speed: -0.62, width: 1.5, alpha: 0.75 },
    { rFrac: 0.86, start: 0.5, len: 2.0, speed: -0.32, width: 1.5, alpha: 0.75 },
    { rFrac: 0.93, start: 2.8, len: 2.3, speed: 0.28, width: 1.3, alpha: 0.60 }
  ];

  let currentMode = 'idle';
  let smoothAmp = 1.0;
  let smoothSpeed = 1.0;

  window.setJarvisCoreMode = (mode) => {
    currentMode = mode;
    if (stateLabel) {
      stateLabel.innerHTML =
        mode === 'speaking'
          ? 'VOCAL OUTPUT<br>// ACTIVE'
          : mode === 'thinking'
          ? 'NEURAL SYNC<br>// PROCESSING'
          : 'SYSTEM STANDBY<br>// ONLINE';
    }
  };

  const modalRoot = findJarvisModal() || document.body;
  const observer = new MutationObserver(() => {
    window.setJarvisCoreMode('speaking');
    clearTimeout(window._jarvisModeTimer);
    window._jarvisModeTimer = setTimeout(() => {
      window.setJarvisCoreMode('idle');
    }, 2400);
  });
  observer.observe(modalRoot, { childList: true, subtree: true });

  function drawCrimsonWaveLoop(cx, cy, baseR, time, ampScale, phaseOffset, strokeStyle, lineWidth, blur) {
    const segments = 140;
    ctx.save();
    ctx.beginPath();

    for (let i = 0; i <= segments; i++) {
      const theta = (i / segments) * Math.PI * 2;
      const wave =
        Math.sin(theta * 2 + time * 1.45 + phaseOffset) * 0.056 * ampScale +
        Math.cos(theta * 3 - time * 1.95 + phaseOffset * 1.3) * 0.042 * ampScale +
        Math.sin(theta * 5 + time * 2.6) * 0.014 * ampScale;

      const r = baseR * (1 + wave);
      const x = cx + Math.cos(theta) * r;
      const y = cy + Math.sin(theta) * r;

      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }

    ctx.closePath();
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = lineWidth;
    if (blur > 0) {
      ctx.shadowColor = '#FE1A52';
      ctx.shadowBlur = blur;
    }
    ctx.stroke();
    ctx.restore();
  }

  const t0 = performance.now();

  function renderCore(now) {
    if (!document.hidden) {
      const t = (now - t0) * 0.001;
      const w = canvas.clientWidth || 200;
      const h = canvas.clientHeight || 164;
      const cx = w * 0.54;
      const cy = h * 0.5;
      const maxR = Math.min(w, h) * 0.46;

      const isSpeaking =
        currentMode === 'speaking' ||
        (typeof window.speechSynthesis !== 'undefined' && window.speechSynthesis.speaking);

      const targetAmp = isSpeaking ? 2.1 : currentMode === 'thinking' ? 1.55 : 1.0;
      const targetSpeed = isSpeaking ? 1.85 : currentMode === 'thinking' ? 2.4 : 1.0;
      smoothAmp += (targetAmp - smoothAmp) * 0.08;
      smoothSpeed += (targetSpeed - smoothSpeed) * 0.08;

      ctx.clearRect(0, 0, w, h);

      // 1. Deep crimson ambient aura
      const crimsonGlow = ctx.createRadialGradient(cx, cy, maxR * 0.34, cx, cy, maxR * 0.85);
      crimsonGlow.addColorStop(0, 'rgba(0, 0, 0, 0)');
      crimsonGlow.addColorStop(0.55, 'rgba(254, 26, 82, 0.22)');
      crimsonGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = crimsonGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, maxR * 0.88, 0, Math.PI * 2);
      ctx.fill();

      // 2. Subtle inner crimson telemetry ring & twin crimson orbital nodes
      const innerOrbitR = maxR * 0.26;
      ctx.save();
      ctx.strokeStyle = 'rgba(254, 26, 82, 0.38)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, innerOrbitR, 0, Math.PI * 2);
      ctx.stroke();

      [t * 0.85, t * 0.85 + Math.PI * 0.82].forEach((ang, idx) => {
        const nx = cx + Math.cos(ang) * innerOrbitR;
        const ny = cy + Math.sin(ang) * innerOrbitR;
        ctx.fillStyle = idx === 0 ? '#FE1A52' : '#FF5C85';
        ctx.shadowColor = '#FE1A52';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(nx, ny, 2.2, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();

      // 3. Rotating crimson orbital arcs
      ctx.save();
      ctx.lineCap = 'round';
      for (const arc of crimsonArcs) {
        const r = maxR * arc.rFrac;
        const a0 = arc.start + t * arc.speed * smoothSpeed;
        ctx.strokeStyle =
          arc.width > 2.2
            ? `rgba(255, 77, 109, ${arc.alpha})`
            : `rgba(254, 26, 82, ${arc.alpha})`;
        ctx.lineWidth = arc.width;
        ctx.beginPath();
        ctx.arc(cx, cy, r, a0, a0 + arc.len);
        ctx.stroke();
      }
      ctx.restore();

      // 4. Dark ruby secondary harmonic wave
      const coreR = maxR * 0.77;
      drawCrimsonWaveLoop(
        cx,
        cy,
        coreR * 0.985,
        t * smoothSpeed,
        smoothAmp * 1.12,
        1.2,
        'rgba(153, 12, 48, 0.92)',
        3.2,
        0
      );

      // 5. Blazing Crimson (#FE1A52) outer plasma ring + rose-white inner filament
      drawCrimsonWaveLoop(
        cx,
        cy,
        coreR,
        t * smoothSpeed,
        smoothAmp,
        0,
        'rgba(254, 26, 82, 0.44)',
        9.0,
        22
      );
      drawCrimsonWaveLoop(
        cx,
        cy,
        coreR,
        t * smoothSpeed,
        smoothAmp,
        0,
        '#FE1A52',
        3.6,
        14
      );
      drawCrimsonWaveLoop(
        cx,
        cy,
        coreR,
        t * smoothSpeed,
        smoothAmp,
        0,
        'rgba(255, 224, 232, 0.95)',
        1.4,
        0
      );

      // 6. Left crimson satellite pulse dot matching your mockup
      const satX = cx - maxR * 1.32;
      const satY = cy - maxR * 0.08 + Math.sin(t * 1.8) * 3;
      const satGlow = ctx.createRadialGradient(satX, satY, 0, satX, satY, 12);
      satGlow.addColorStop(0, 'rgba(254, 26, 82, 0.55)');
      satGlow.addColorStop(1, 'rgba(254, 26, 82, 0)');
      ctx.fillStyle = satGlow;
      ctx.beginPath();
      ctx.arc(satX, satY, 12, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FF2E63';
      ctx.beginPath();
      ctx.arc(satX, satY, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    requestAnimationFrame(renderCore);
  }

  requestAnimationFrame(renderCore);
})();