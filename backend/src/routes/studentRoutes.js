import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { asyncHandler, HttpError } from '../middleware/errorHandler.js';

const router = Router();

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { schoolId, caseStudy } = req.query;
    const where = {};

    if (schoolId) where.schoolId = String(schoolId);
    if (caseStudy === 'true') where.isCaseStudy = true;
    if (caseStudy === 'false') where.isCaseStudy = false;

    const students = await prisma.student.findMany({
      where,
      include: {
        school: {
          select: {
            id: true,
            code: true,
            name: true,
            shortName: true,
          },
        },
        _count: {
          select: {
            assessments: true,
            learningActivities: true,
          },
        },
      },
      orderBy: { name: 'asc' },
    });

    res.json({
      ok: true,
      count: students.length,
      data: students,
    });
  })
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const identifier = String(req.params.id || '').trim();
    if (!identifier) {
      throw new HttpError(400, 'INVALID_STUDENT_ID', 'Student identifier is required.');
    }

    const student = await prisma.student.findFirst({
      where: {
        OR: [
          { id: identifier },
          { enrollmentNo: identifier },
          { registrationCode: identifier },
        ],
      },
      include: {
        school: true,
        assessments: {
          orderBy: { semesterNumber: 'asc' },
          include: {
            results: {
              orderBy: { competency: { displayOrder: 'asc' } },
              include: {
                competency: {
                  select: {
                    id: true,
                    name: true,
                    shortName: true,
                    weight: true,
                    displayOrder: true,
                  },
                },
              },
            },
          },
        },
        learningPathways: {
          orderBy: { semesterNumber: 'asc' },
          include: {
            activities: true,
          },
        },
        learningActivities: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!student) {
      throw new HttpError(404, 'STUDENT_NOT_FOUND', `Student "${identifier}" was not found.`);
    }

    res.json({
      ok: true,
      data: student,
    });
  })
);

router.get(
  '/:id/assessments',
  asyncHandler(async (req, res) => {
    const identifier = String(req.params.id || '').trim();
    if (!identifier) {
      throw new HttpError(400, 'INVALID_STUDENT_ID', 'Student identifier is required.');
    }

    const student = await prisma.student.findFirst({
      where: {
        OR: [
          { id: identifier },
          { enrollmentNo: identifier },
          { registrationCode: identifier },
        ],
      },
      select: {
        id: true,
        name: true,
        enrollmentNo: true,
        registrationCode: true,
        schoolId: true,
      },
    });

    if (!student) {
      throw new HttpError(404, 'STUDENT_NOT_FOUND', `Student "${identifier}" was not found.`);
    }

    const assessments = await prisma.assessment.findMany({
      where: { studentId: student.id },
      orderBy: { semesterNumber: 'asc' },
      include: {
        results: {
          orderBy: { competency: { displayOrder: 'asc' } },
          include: {
            competency: {
              select: {
                id: true,
                name: true,
                shortName: true,
                weight: true,
                displayOrder: true,
              },
            },
          },
        },
      },
    });

    res.json({
      ok: true,
      student,
      count: assessments.length,
      data: assessments,
    });
  })
);

export default router;
