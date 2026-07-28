import { Router } from 'express';
import { store } from '../lib/store.js';
import { recommend } from '../lib/recommend.js';
import { asyncHandler, requireAuth, type AuthedRequest } from '../lib/http.js';

export const recommendationsRouter = Router();

// Personalised recommendations for the authenticated user based on mood trend.
recommendationsRouter.get(
  '/',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const db = await store.load();
    const moods = db.moods.filter((m) => m.userId === req.user!.sub);
    const result = recommend(moods, db.meditations);
    return res.json(result);
  }),
);
