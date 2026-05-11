import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.js';
import { recommendCommunities, summarizeMessages } from '../services/openai.js';

const router = Router();

router.post('/summarize', requireAuth, async (req, res) => {
  const parsed = z.object({ messages: z.array(z.string()).min(1) }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  return res.json(await summarizeMessages(parsed.data.messages));
});

router.post('/recommend', requireAuth, async (req, res) => {
  const parsed = z.object({ interests: z.array(z.string()), course: z.string().optional() }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  return res.json(await recommendCommunities(parsed.data));
});

export default router;

