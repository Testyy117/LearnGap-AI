export async function callAI(prompt: string): Promise<string> {
  const geminiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  const openRouterKey = process.env.OPENROUTER_API_KEY || process.env.OPENAI_API_KEY;

  try {
    if (geminiKey) {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
          }),
        }
      );
      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) return text;
    }

    if (openRouterKey) {
      const isOpenRouter = openRouterKey.startsWith('sk-or-');
      const endpoint = isOpenRouter
        ? 'https://openrouter.ai/api/v1/chat/completions'
        : 'https://api.openai.com/v1/chat/completions';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${openRouterKey}`,
        },
        body: JSON.stringify({
          model: isOpenRouter ? 'google/gemini-2.0-flash-001' : 'gpt-4o-mini',
          messages: [{ role: 'user', content: prompt }],
        }),
      });
      const data = await res.json();
      if (data?.choices?.[0]?.message?.content) {
        return data.choices[0].message.content;
      }
    }
  } catch (error) {
    console.error('AI API fallback triggered:', error);
  }

  return buildAdaptiveTutorFallback(prompt);
}

function buildAdaptiveTutorFallback(prompt: string): string {
  const cleanTopic = prompt
    .replace(/^(explain|teach me|what is|how does|help me with|solve)\s+/i, '')
    .replace(/\?+$/, '')
    .trim();

  return `### Concept Breakdown: ${cleanTopic || 'Core Topic'}

**1. Core Intuition**
At its foundation, **${cleanTopic || 'this concept'}** works by connecting fundamental principles to observable patterns. Rather than memorizing isolated facts, focus on *why* each step follows the previous one.

**2. Key Principles to Master**
- **Foundational Rule:** Identify the primary inputs, forces, or definitions governing the system before solving.
- **Common Misconception Alert:** Students often confuse surface-level definitions with underlying mechanisms—always test your intuition on an edge case.
- **Exam Application:** Break multi-step problems into known values, governing relationships, and unit/logic verification.

**3. Quick Check-In**
Try explaining **${cleanTopic || 'this idea'}** back in one sentence, or tell me which specific part feels unclear so we can drill deeper!`;
}
