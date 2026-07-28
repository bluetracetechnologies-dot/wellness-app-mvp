import { Router } from 'express';
import { z } from 'zod';
import { store } from '../lib/store.js';
import { makeId } from '../lib/id.js';
import { asyncHandler, requireAdmin } from '../lib/http.js';

export const meditationsRouter = Router();

// Public catalog list, optionally filtered by category.
meditationsRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const { category } = req.query;
    let items = (await store.load()).meditations;
    if (typeof category === 'string') {
      items = items.filter((m) => m.category === category);
    }
    return res.json({ meditations: items });
  }),
);

meditationsRouter.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const item = (await store.load()).meditations.find((m) => m.id === req.params.id);
    if (!item) return res.status(404).json({ error: 'Meditation not found' });
    return res.json({ meditation: item });
  }),
);

const newMeditationSchema = z.object({
  title: z.string().min(1),
  category: z.enum(['calm', 'sleep', 'focus', 'energy', 'anxiety']),
  durationMin: z.number().int().min(1).max(180),
  description: z.string().min(1),
  audioUrl: z.string().url(),
  tags: z.array(z.string()).default([]),
});

// Admin: add a meditation to the catalog (guarded by x-admin-key header).
meditationsRouter.post(
  '/',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const parsed = newMeditationSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid input', details: parsed.error.flatten() });
    }
    const item = { id: makeId('med'), ...parsed.data };
    await store.mutate((db) => db.meditations.push(item));
    return res.status(201).json({ meditation: item });
  }),
);
