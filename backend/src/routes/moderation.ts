import { Router } from 'express';
import { z } from 'zod';
import { AuthedRequest, requireAuth } from '../middleware/auth.js';
import { createUserSupabase } from '../services/supabase.js';

const router = Router();

router.post('/reports', requireAuth, async (req: AuthedRequest, res) => {
  const parsed = z
    .object({
      reportedUserId: z.string().uuid(),
      messageId: z.string().uuid().optional(),
      reason: z.string().min(3).max(500),
    })
    .safeParse(req.body);

  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const db = createUserSupabase(req.accessToken ?? '');
  const { data, error } = await db
    .from('reports')
    .insert({
      reporter_id: req.user?.id,
      reported_user_id: parsed.data.reportedUserId,
      message_id: parsed.data.messageId,
      reason: parsed.data.reason,
    })
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  return res.status(201).json({ report: data });
});

export default router;
