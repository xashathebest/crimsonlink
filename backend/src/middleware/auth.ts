import { NextFunction, Request, Response } from 'express';
import { supabase } from '../services/supabase.js';

export type AuthedRequest = Request & {
  user?: {
    id: string;
    email?: string;
  };
  accessToken?: string;
};

export async function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  const token = req.headers.authorization?.replace('Bearer ', '');

  if (!token) {
    return res.status(401).json({ error: 'Missing bearer token' });
  }

  const { data, error } = await supabase.auth.getUser(token);

  if (error || !data.user) {
    return res.status(401).json({ error: 'Invalid session' });
  }

  req.user = { id: data.user.id, email: data.user.email };
  req.accessToken = token;
  next();
}
