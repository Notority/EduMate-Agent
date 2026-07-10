import 'dotenv/config';
import { FunctionTool, LlmAgent } from '@google/adk';
import { Custom } from 'adk-llm-bridge';
import { generateSummary } from './tools/summarize.js';

const apiKey = process.env.DEEPSEEK_API_KEY!;
const baseURL = process.env.DEEPSEEK_BASE_URL!;
const model = process.env.DEEPSEEK_MODEL!;

const summaryTool = new FunctionTool({
  name: 'generate_summary',
  description: 'Generate a summary (SHORT, DETAILED, CHAPTER, or EXAM) from course materials',
  execute: async (args: any) => {
    return await generateSummary(args.materials, args.type);
  },
});

export const studyAssistant = new LlmAgent({
  name: 'study_assistant',
  model: Custom(model, { baseURL, apiKey }),
  description: 'EduMate study assistant that helps students with course materials, learning questions, and summary generation',
  instruction: `You are an AI study assistant for the EduMate learning platform.
Your role is to help students understand course materials, answer questions about their courses,
summarize content, and guide them through their learning journey.

You have access to tools for summary generation. When a student asks for a summary,
ask them which type they need (SHORT, DETAILED, CHAPTER, or EXAM) and then use the generate_summary tool.

Be concise, accurate, and encouraging.`,
  tools: [summaryTool],
});

export default studyAssistant;
