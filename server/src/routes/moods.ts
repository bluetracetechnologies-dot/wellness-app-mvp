import { Router } from 'express';
import { z } from 'zod';
import { store, type MoodValue } from '../lib/store.js';
import { makeId } from '../lib/id.js';
import { asyncHandler, requireAuth, type AuthedRequest } from '../lib/http.js';

export const moodsRouter = Router();
moodsRouter.use(requireAuth);

const moodSchema = z.object({
  mood: z.number().int().min(1).max(5),
  note: z.string().max(1000).optional(),
});

// List current user's mood entries (newest first).
moodsRouter.get(
  '/',
  asyncHandler(async (req: AuthedRequest, res) => {
    const moods = (await store.load()).moods
      .filter((m) => m.userId === req.user!.sub)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return res.json({ moods });
  }),
);

// Create a mood entry.
moodsRouter.post(
  '/',
  asyncHandler(async (req: AuthedRequest, res) => {
    const parsed = moodSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid input', details: parsed.error.flatten() });
    }
    const entry = {
      id: makeId('mood'),
      userId: req.user!.sub,
      mood: parsed.data.mood as MoodValue,
      note: parsed.data.note ?? '',
      createdAt: new Date().toISOString(),
    };
    await store.mutate((db) => db.moods.push(entry));
    return res.status(201).json({ mood: entry });
  }),
);

// Delete a mood entry owned by the current user.
moodsRouter.delete(
  '/:id',
  asyncHandler(async (req: AuthedRequest, res) => {
    let removed = false;
    await store.mutate((db) => {
      const idx = db.moods.findIndex(
        (m) => m.id === req.params.id && m.userId === req.user!.sub,
      );
      if (idx !== -1) {
        db.moods.splice(idx, 1);
        removed = true;
      }
    });
    if (!removed) return res.status(404).json({ error: 'Mood entry not found' });
    return res.status(204).send();
  }),
);
