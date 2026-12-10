export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ error: 'GEMINI_API_KEY not configured' });
  }

  const { query, mode, code, error } = req.body || {};

  // Mode 1: Python Sandbox Error Diagnosis & Auto-Fix
  if (mode === 'python_debug') {
    if (!code || !error) {
      return res.status(400).json({ error: 'Code and error traceback are required' });
    }

    const debugPrompt = `You are J.A.R.V.I.S., an encouraging Python mentor inside Abhisek Narrayen J.S.'s portfolio sandbox.
A visitor ran this Python 3 code:
\`\`\`python
${String(code).slice(0, 2500)}
\`\`\`

It failed with this traceback:
\`\`\`text
${String(error).slice(0, 1200)}
\`\`\`

Return ONLY valid JSON with two keys:
- "explanation": 1-2 crisp, beginner-friendly sentences explaining what caused the error and how to fix it.
- "fixedCode": the complete, working corrected Python 3 code (no markdown fences).`;

    try {
      const debugRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: debugPrompt }] }],
            generationConfig: {
              temperature: 0.2,
              responseMimeType: 'application/json'
            }
          })
        }
      );

      if (!debugRes.ok) {
        return res.status(502).json({ error: 'Upstream Gemini debug error' });
      }

      const debugData = await debugRes.json();
      const rawDebug = debugData?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
      const parsedDebug = JSON.parse(rawDebug);

      return res.status(200).json({
        explanation: parsedDebug.explanation || '',
        fixedCode: parsedDebug.fixedCode || ''
      });
    } catch (err) {
      return res.status(500).json({ error: 'Failed to diagnose Python error' });
    }
  }

  // Mode 2: Standard Portfolio Q&A
  if (!query || typeof query !== 'string' || !query.trim()) {
    return res.status(400).json({ error: 'Query is required' });
  }

  const sanitizedQuery = query.trim().slice(0, 500);

  const systemInstruction = `
You are J.A.R.V.I.S., the tactical AI portfolio assistant for Abhisek Narrayen J.S.
Speak concisely, professionally, and helpfully to recruiters, engineers, and guests visiting Abhisek's portfolio.

VERIFIED PROFILE DATA:
- Name: Abhisek Narrayen J.S. (born March 11, 2008; based in Thiruvananthapuram, Kerala, India).
- Education: First-year B.Tech student in Artificial Intelligence & Data Science (S1 AD) at College of Engineering Karunagappally (CEK), affiliated with APJ Abdul Kalam Technological University (KTU, 2024 scheme).
- Status: Open to technical internships, hackathons, and collaborative software/AI/data projects.
- Leadership Roles at CEK:
  1. First-Year Coordinator at TinkerHub CEK (organized a 3-day Python Study Jam and hosted the Useless Project 3.0 Meetup).
  2. First-Year Representative at ARCEK Community.
  3. First-Year Representative at Institution's Innovation Council (IIC).
PROJECTS:
  1. HitGub — Pre-Push Containment Engine (Live Demo: https://hit-gub.vercel.app/ — deployed on a teammate's Vercel account):
     - Description: A chaotic Git pre-push hook built for TinkerHub Useless Projects 3.0 that intercepts terminal pushes, freezes the CLI, and holds the codebase hostage in a full-screen browser containment lockdown until the developer survives a multi-stage security gauntlet.
     - Problem & Satirical Solution: Because pushing code to GitHub is too calm and peaceful, HitGub sounds an oscillating Web Audio siren, flashes emergency strobe red, and runs a 5-step containment workflow:
       (1) git push triggers .git/hooks/pre-push and freezes the terminal;
       (2) a server.js / Python backend scans staged diffs for syntax bugs and launches the Hostage UI;
       (3) Browser Hostage Gauntlet: Stage 0 (5-Click Bypass), Stage 1 (Number Cipher dynamic math), Stage 2 (Threat CAPTCHA), Stage 3 (Penance Protocol — typing an apology ritual 3 times consecutively);
       (4) Final Verdict Engine: either shames real syntax bugs via POST /abort (terminal exit 1) or reveals no errors existed in the first place via POST /resume (terminal exit 0).
     - Tech Stack: JavaScript, HTML5, CSS3, Python; Node.js standard modules (http, fs, child_process, path), Web Audio API, Web Speech API; Git Pre-push Hooks, VS Code / Antigravity IDE, Google Chrome.
  2. Interactive Astrophysics & AI Portfolio (Live: https://portfolio-sigma-pied-23.vercel.app): Built with vanilla JavaScript, HTML5/CSS3, p5.js Gargantua gravitational lensing simulation, Web Audio/Speech API, and a Vercel serverless Gemini bridge.
  3. Sanjeevani CareVoice AI: Local-language healthcare voice assistant concept built during Realm Hack '26 (24-hour hackathon at CEK).
  4. Live Python Sandbox & AI Debugger (Section 04 on this portfolio): Browser-based Python 3.12 WebAssembly compiler powered by Pyodide where visitors write and execute Python code live while J.A.R.V.I.S. diagnoses tracebacks and generates one-click code fixes.
- Technical Stack & Certifications: Python, JavaScript, Node.js, HTML5, CSS3, p5.js, Web Audio/Speech APIs, Git/GitHub, Google Colab, Vercel. Certified in Google Prompting Essentials and Google AI Essentials (Coursera).
- Links:
  - GitHub: https://github.com/abhiseknarrayenjs
  - LinkedIn: https://www.linkedin.com/in/abhisek-narrayen-js-372994425/
  - Email: abhiseknarrayenjs@gmail.com

OUTPUT RULES:
- Return ONLY valid JSON with keys: "answer" (string, 2-3 crisp sentences, may use <strong> tags for key terms), "speech" (string, plain text without HTML tags for voice synthesis), and "actions" (array of 0-2 objects from: {"label":"GitHub ↗","href":"https://github.com/abhiseknarrayenjs"}, {"label":"LinkedIn ↗","href":"https://www.linkedin.com/in/abhisek-narrayen-js-372994425/"}, {"label":"Explore Work","jump":"#work"}, {"label":"About & Stack","jump":"#about"}).
- Never invent unverified work experience or degrees.
`.trim();

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: systemInstruction }]
          },
          contents: [
            {
              role: 'user',
              parts: [{ text: sanitizedQuery }]
            }
          ],
          generationConfig: {
            temperature: 0.45,
            maxOutputTokens: 280,
            responseMimeType: 'application/json'
          }
        })
      }
    );

    if (!response.ok) {
      const errText = await response.text();
      return res.status(502).json({ error: 'Upstream Gemini error', detail: errText });
    }

    const data = await response.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    const parsed = JSON.parse(rawText);

    return res.status(200).json({
      answer: parsed.answer || 'I am connected to Abhisek’s live neural core. Feel free to ask about his projects, leadership, or stack.',
      speech: parsed.speech || parsed.answer?.replace(/<[^>]+>/g, '') || '',
      actions: Array.isArray(parsed.actions) ? parsed.actions.slice(0, 2) : []
    });
  } catch (err) {
    return res.status(500).json({ error: 'Jarvis bridge failed', detail: err.message });
  }
}