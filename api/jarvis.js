export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ error: 'GEMINI_API_KEY not configured' });
  }

  const { query } = req.body || {};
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
- Key Builds:
  1. HitGub: A satirical Git pre-push hook and Node.js syntax-checking/containment simulation built with a teammate for TinkerHub's Useless Projects 3.0.
  2. Interactive Astrophysics & AI Portfolio: Built with vanilla JavaScript, HTML5/CSS3, p5.js (Interstellar Gargantua wormhole & black hole physics), Web Audio API synthesis, Web Speech API voice recognition, and a Gemini serverless bridge.
  3. Sanjeevani CareVoice AI: Local-language healthcare voice assistant concept built during Realm Hack '26 (24-hour hackathon at CEK).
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