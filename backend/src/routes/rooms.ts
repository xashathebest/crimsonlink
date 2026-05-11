import { Router } from 'express';
import { z } from 'zod';
import { requireAuth, AuthedRequest } from '../middleware/auth.js';
import { createUserSupabase, supabaseAdmin } from '../services/supabase.js';

const router = Router();

const createRoomSchema = z.object({
  name: z.string().min(3).max(80),
  description: z.string().max(240).optional(),
  kind: z.enum(['global', 'interest', 'department', 'community']).default('community'),
  communityId: z.string().uuid().optional(),
});

router.get('/', requireAuth, async (_req, res) => {
  const { data, error } = await supabaseAdmin
    .from('chat_rooms')
    .select('id,name,description,kind,crimson_score,created_at')
    .order('crimson_score', { ascending: false });

  if (error) return res.status(500).json({ error: error.message });
  return res.json({ rooms: data });
});

router.post('/', requireAuth, async (req: AuthedRequest, res) => {
  const parsed = createRoomSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const db = createUserSupabase(req.accessToken ?? '');
  const { data, error } = await db
    .from('chat_rooms')
    .insert({
      name: parsed.data.name,
      description: parsed.data.description,
      kind: parsed.data.kind,
      community_id: parsed.data.communityId,
      created_by: req.user?.id,
    })
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  return res.status(201).json({ room: data });
});

export default router;
