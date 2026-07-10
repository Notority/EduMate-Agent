import 'dotenv/config';
import { Runner, InMemorySessionService, LlmAgent } from '@google/adk';
import { Custom } from 'adk-llm-bridge';
import * as readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';

const apiKey = process.env.DEEPSEEK_API_KEY!;
const baseURL = process.env.DEEPSEEK_BASE_URL!;
const model = process.env.DEEPSEEK_MODEL!;

const agent = new LlmAgent({
  name: 'study_assistant',
  model: Custom(model, { baseURL, apiKey }),
  description: 'EduMate study assistant',
  instruction: `You are an AI study assistant for the EduMate learning platform.
Help students understand course materials, answer questions, and guide their learning.
Be concise, accurate, and encouraging.`,
});

const sessionService = new InMemorySessionService();
const runner = new Runner({ agent, appName: 'edumate', sessionService });

async function main() {
  const session = await sessionService.createSession({
    appName: 'edumate',
    userId: 'user_1',
    sessionId: 'session_1',
  });

  const rl = readline.createInterface({ input, output, terminal: true });
  console.log('\n\x1b[36m=== EduMate Study Assistant (DeepSeek) ===\x1b[0m');
  console.log('Type \x1b[33mexit\x1b[0m to quit.\n');

  while (true) {
    const prompt = await rl.question('\x1b[32mYou:\x1b[0m ');
    if (prompt.toLowerCase() === 'exit') break;

    console.log('\x1b[36mAssistant:\x1b[0m');
    const result = runner.runAsync({
      sessionId: session.id,
      userId: 'user_1',
      newMessage: { role: 'user', parts: [{ text: prompt }] },
    });

    for await (const event of result) {
      if (event.content?.parts?.[0]?.text) {
        process.stdout.write(event.content.parts[0].text);
      }
    }
    console.log('\n');
  }

  rl.close();
}

main().catch(console.error);
