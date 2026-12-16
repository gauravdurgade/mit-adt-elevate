import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = Router();

router.get(
  '/',
  asyncHandler(async (_req, res) => {
    const competencies = await prisma.competency.findMany({
      orderBy: { displayOrder: 'asc' },
    });

    res.json({
      ok: true,
      count: competencies.length,
      data: competencies,
    });
  })
);

export default router;
