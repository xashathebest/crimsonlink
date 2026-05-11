import { Router } from 'express';
import { z } from 'zod';
import { AuthedRequest, requireAuth } from '../middleware/auth.js';
import { moderateText } from '../services/openai.js';
import { createUserSupabase, supabaseAdmin } from '../services/supabase.js';

const router = Router();

const sendMessageSchema = z.object({
  roomId: z.string(),
  body: z.string().min(1).max(2000),
  replyToId: z.string().uuid().optional(),
});

router.get('/:roomId', requireAuth, async (req: AuthedRequest, res) => {
  const db = createUserSupabase(req.accessToken ?? '');
  const { data, error } = await db
    .from('messages')
    .select('id,room_id,user_id,body,reply_to_id,created_at,profiles(username,avatar_url,department)')
    .eq('room_id', req.params.roomId)
    .order('created_at', { ascending: true })
    .limit(100);

  if (error) return res.status(500).json({ error: error.message });
  return res.json({ messages: data });
});

router.post('/', requireAuth, async (req: AuthedRequest, res) => {
  const parsed = sendMessageSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const moderation = await moderateText(parsed.data.body);
  if (moderation.blocked) {
    return res.status(422).json({ error: 'Message blocked by moderation', moderation });
  }

  const { data, error } = await supabaseAdmin
    .from('messages')
    .insert({
      room_id: parsed.data.roomId,
      user_id: req.user?.id,
      body: parsed.data.body,
      reply_to_id: parsed.data.replyToId,
      moderation_score: moderation.score,
    })
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  return res.status(201).json({ message: data });
});

export default router;
