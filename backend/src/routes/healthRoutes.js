import { Router } from 'express';
import { checkDatabaseHealth } from '../lib/prisma.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = Router();

router.get(
  '/',
  asyncHandler(async (_req, res) => {
    const database = await checkDatabaseHealth();
    res.json({
      ok: true,
      data: {
        service: 'studentpulse-backend',
        status: 'up',
        timestamp: new Date().toISOString(),
        database,
      },
    });
  })
);

export default router;
