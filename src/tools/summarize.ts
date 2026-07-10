import 'dotenv/config';

const apiKey = process.env.DEEPSEEK_API_KEY!;
const baseURL = process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com/v1';
const model = process.env.DEEPSEEK_MODEL || 'deepseek-chat';

const PROMPTS: Record<string, string> = {
  SHORT: 'Generate a short summary (2-3 paragraphs) of the following course materials. Focus only on the most important concepts and key takeaways.',
  DETAILED: 'Generate a detailed comprehensive summary of the following course materials. Cover all major topics, subtopics, definitions, and important details. Organize it with clear sections and bullet points.',
  CHAPTER: 'Organize the following course materials into chapters or sections. For each chapter, provide a title and a brief summary of the key concepts covered.',
  EXAM: 'Create an exam study guide from the following course materials. Include key definitions, formulas, important concepts, and potential quiz questions. Format it as a structured study reference.',
};

interface Material {
  fileName: string;
  fileType: string;
}

export async function generateSummary(materials: Material[], type: string): Promise<string> {
  const context = materials.length === 0
    ? 'No study materials are currently available for this course.'
    : materials.map((m, i) => `${i + 1}. ${m.fileName} (${m.fileType})`).join('\n');

  const systemPrompt = PROMPTS[type.toUpperCase()] || 'Summarize the following course materials clearly and concisely.';
  const userPrompt = `Please generate a ${type.toLowerCase()} summary based on these course materials:\n\n${context}`;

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
      max_tokens: 2048,
    }),
  });

  const data = await response.json() as any;
  return data?.choices?.[0]?.message?.content || 'Sorry, I could not generate a summary. Please try again.';
}
