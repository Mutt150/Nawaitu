// Gemini API Integration for AI features
const GEMINI_KEY = import.meta.env.VITE_GEMINI_API_KEY || '';
const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';
const API_TIMEOUT_MS = 12000;

const fetchJsonWithTimeout = async (url, options, timeoutMs = API_TIMEOUT_MS) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
};

export const isAIConfigured = () => !!GEMINI_KEY;

export const analyzeSentiment = async (text) => {
  if (!GEMINI_KEY || !text.trim()) return null;
  try {
    const data = await fetchJsonWithTimeout(`${GEMINI_URL}?key=${GEMINI_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: `Analyze the sentiment of this daily reflection journal entry. Return ONLY a JSON object with these fields:
- "sentiment": one of "positive", "neutral", "negative"
- "score": a number from 1 to 10 (1=very negative, 10=very positive)
- "insight": a brief encouraging 1-sentence insight in Bahasa Indonesia
- "suggestion": a brief 1-sentence actionable suggestion in Bahasa Indonesia

Journal entry:
"${text.substring(0, 1000)}"

Return ONLY the JSON, no markdown formatting.`
          }]
        }]
      })
    });
    const responseText = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
    // Parse JSON from response
    const cleaned = responseText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    return JSON.parse(cleaned);
  } catch (err) {
    console.error('AI analysis failed:', err);
    return null;
  }
};

export const generateDailyChallenge = async (missedHabits = [], completedHabits = []) => {
  if (!GEMINI_KEY) return null;
  try {
    const data = await fetchJsonWithTimeout(`${GEMINI_URL}?key=${GEMINI_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: `You are a motivational Islamic lifestyle coach. Based on the user's habit data, generate ONE personalized daily challenge.

Habits the user often MISSES: ${missedHabits.join(', ') || 'none specified'}
Habits the user regularly COMPLETES: ${completedHabits.join(', ') || 'none specified'}

Return ONLY a JSON object:
- "title": challenge title in Bahasa Indonesia (max 40 chars)
- "description": brief description in Bahasa Indonesia (max 100 chars)
- "xp": suggested XP reward (number between 20-50)
- "category": one of "Islamic", "Health", "Learning", "Wellness", "Productivity"

Return ONLY the JSON, no markdown.`
          }]
        }]
      })
    });
    const responseText = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const cleaned = responseText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    return JSON.parse(cleaned);
  } catch (err) {
    console.error('AI challenge generation failed:', err);
    return null;
  }
};
