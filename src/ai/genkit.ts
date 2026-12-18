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

function extractCleanTopic(rawPrompt: string): string {
  const afterColon = rawPrompt.includes(':')
    ? rawPrompt.split(':').slice(1).join(':')
    : rawPrompt;

  return afterColon
    .replace(/^(explain|teach me|what is|how does|help me with|solve)\s+/i, '')
    .replace(/\s*(simply|completely|for me pls|pls)\s*$/i, '')
    .replace(/\?+$/, '')
    .trim() || 'this topic';
}

function buildAdaptiveTutorFallback(prompt: string): string {
  const topic = extractCleanTopic(prompt);

  return `Concept Breakdown: ${topic}

1. Core Intuition
At its foundation, ${topic} works by connecting basic principles to clear cause-and-effect patterns. Focus on why each step happens rather than memorizing words alone.

2. Key Principles to Master
- Core Rule: Identify the starting inputs, forces, or conditions before solving.
- Common Misconception Alert: Watch out for mixing up surface definitions with how the process actually works in edge cases.
- Exam Strategy: List what is given, state the governing rule or formula, and check your units or logic at the end.

3. Quick Check-In
Try summarizing ${topic} in one sentence, or tell me which part you want to practice with a question.`;
}
