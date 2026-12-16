import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = Router();

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { registration, analytics } = req.query;
    const where = {};

    if (registration === 'true') where.enabledForRegistration = true;
    if (analytics === 'true') where.enabledForAnalytics = true;

    const schools = await prisma.school.findMany({
      where,
      orderBy: { name: 'asc' },
    });

    res.json({
      ok: true,
      count: schools.length,
      data: schools,
    });
  })
);

export default router;
