import { Router } from 'express';
import { z } from 'zod';
import { store } from '../lib/store.js';
import { hashPassword, verifyPassword, signToken } from '../lib/auth.js';
import { makeId } from '../lib/id.js';
import { asyncHandler, requireAuth, type AuthedRequest } from '../lib/http.js';

export const authRouter = Router();

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().min(1).optional(),
});

authRouter.post(
  '/signup',
  asyncHandler(async (req, res) => {
    const parsed = credentialsSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid input', details: parsed.error.flatten() });
    }
    const { email, password, name } = parsed.data;
    const existing = (await store.load()).users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase(),
    );
    if (existing) {
      return res.status(409).json({ error: 'Email already registered' });
    }
    const user = {
      id: makeId('usr'),
      email,
      name: name ?? email.split('@')[0],
      passwordHash: await hashPassword(password),
      createdAt: new Date().toISOString(),
    };
    await store.mutate((db) => db.users.push(user));
    const token = signToken({ sub: user.id, email: user.email });
    return res.status(201).json({
      token,
      user: { id: user.id, email: user.email, name: user.name },
    });
  }),
);

authRouter.post(
  '/login',
  asyncHandler(async (req, res) => {
    const parsed = credentialsSchema.pick({ email: true, password: true }).safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid input' });
    }
    const { email, password } = parsed.data;
    const user = (await store.load()).users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase(),
    );
    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const token = signToken({ sub: user.id, email: user.email });
    return res.json({ token, user: { id: user.id, email: user.email, name: user.name } });
  }),
);

authRouter.get(
  '/me',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const user = (await store.load()).users.find((u) => u.id === req.user!.sub);
    if (!user) return res.status(404).json({ error: 'User not found' });
    return res.json({ user: { id: user.id, email: user.email, name: user.name } });
  }),
);
