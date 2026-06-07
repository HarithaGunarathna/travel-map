import { Router } from 'express';
import { requireAuth } from '../middleware/auth';

const router = Router();

// Returns the authenticated user's details.
router.get('/me', requireAuth, (req, res) => {
  res.json({ user: req.user });
});

export default router;
