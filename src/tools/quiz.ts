import 'dotenv/config';

const apiKey = process.env.DEEPSEEK_API_KEY!;
const baseURL = process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com/v1';
const model = process.env.DEEPSEEK_MODEL || 'deepseek-chat';

const PROMPTS: Record<string, string> = {
  MCQ: 'Create a multiple-choice quiz with 5 questions. Each question must have exactly 4 options (A, B, C, D) with one correct answer and a brief explanation.',
  TRUE_FALSE: 'Create a true/false quiz with 5 questions. Each question must have a true/false answer and a brief explanation.',
  SHORT_ANSWER: 'Create a short-answer quiz with 5 questions. Each question should have a concise correct answer and a brief explanation.',
};

interface Material {
  fileName: string;
  fileType: string;
}

export async function generateQuiz(materials: Material[], type: string, courseTitle: string): Promise<string> {
  const context = materials.length === 0
    ? 'No study materials are currently available for this course.'
    : materials.map((m, i) => `${i + 1}. ${m.fileName} (${m.fileType})`).join('\n');

  const systemPrompt = PROMPTS[type.toUpperCase()] || PROMPTS.MCQ;
  const userPrompt = `Generate a ${type.toLowerCase()} quiz for the course "${courseTitle}" based on these materials:\n\n${context}\n\nRespond ONLY with valid JSON in this exact format (no markdown, no code fences):\n{\n  "title": "Quiz title",\n  "questions": [\n    {\n      "question": "Question text?",\n      "options": "A) Option1\\nB) Option2\\nC) Option3\\nD) Option4",\n      "answer": "A",\n      "explanation": "Why this is correct"\n    }\n  ]\n}\n\nFor TRUE_FALSE, set options to "A) True\\nB) False" and answer to "A" or "B".\nFor SHORT_ANSWER, set options to "" and answer to the correct text.`;

  const response = await fetch(`${baseURL}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.7,
      max_tokens: 4096,
    }),
  });

  const data = await response.json() as any;
  const content: string = data?.choices?.[0]?.message?.content || '';

  try {
    const cleaned = content.replace(/```json\s*/i, '').replace(/```\s*$/, '').trim();
    const parsed = JSON.parse(cleaned);
    return JSON.stringify(parsed);
  } catch {
    return JSON.stringify({
      title: `${type} Quiz - ${courseTitle}`,
      questions: [{ question: 'Failed to parse quiz. Please try again.', options: '', answer: '', explanation: '' }],
    });
  }
}
