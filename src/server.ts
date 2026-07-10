import express from 'express';
import cors from 'cors';
import { generateSummary } from './tools/summarize.js';
import { generateQuiz } from './tools/quiz.js';

const app = express();
app.use(cors());
app.use(express.json());

const PORT = parseInt(process.env.AGENT_PORT || '3001');

app.post('/api/summarize', async (req, res) => {
  try {
    const { materials, type } = req.body;
    if (!materials || !type) {
      res.status(400).json({ error: 'materials and type are required' });
      return;
    }
    const content = await generateSummary(materials, type);
    res.json({ content });
  } catch (err: any) {
    console.error('Summary generation failed:', err);
    res.status(500).json({ error: err.message || 'Summary generation failed' });
  }
});

app.post('/api/generate-quiz', async (req, res) => {
  try {
    const { materials, type, courseTitle } = req.body;
    if (!materials || !type) {
      res.status(400).json({ error: 'materials and type are required' });
      return;
    }
    const result = await generateQuiz(materials, type, courseTitle || 'Course');
    res.json(JSON.parse(result));
  } catch (err: any) {
    console.error('Quiz generation failed:', err);
    res.status(500).json({ error: err.message || 'Quiz generation failed' });
  }
});

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.listen(PORT, () => {
  console.log(`EduMate Agent API running on http://localhost:${PORT}`);
});
