import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { DEFAULT_COMPETENCY_CONFIG } from '../../src/config/competencyConfig.js';
import {
  REGISTRATION_SCHOOLS,
  SCHOOL_PROGRAMS_MAP,
} from '../../src/config/registrationConfig.js';
import { ANALYTICS_SCHOOLS } from '../../src/config/schoolsConfig.js';
import { CASE_STUDY_STUDENTS } from '../../src/data/caseStudies/index.js';
import { PATHWAY_CATALOG } from '../../src/data/mockPlatformData.js';
import {
  analyzeSkillGaps,
  calculateWeightedScore,
  recommendInterventions,
} from '../../src/utils/competencyEngine.js';

const DEMO_FACULTY_SESSIONS = [
  {
    id: 'faculty-session-leadership',
    title: 'Leadership Session by Faculty Mentor 01',
    focus: 'Leadership & Student Initiative',
    format: 'College Faculty Session',
  },
  {
    id: 'faculty-session-pbl',
    title: 'PBL Awareness Session by Faculty Mentor 02',
    focus: 'Project-Based Learning (PBL) Orientation',
    format: 'College Faculty Session',
  },
  {
    id: 'faculty-session-consultation',
    title: 'Consultation Session by Faculty Mentor 03',
    focus: 'Personalized Academic & Career Consultation',
    format: 'College Faculty Session',
  },
];

const prisma = new PrismaClient();

const REGISTRATION_SHORT_NAMES = {
  SOC: 'Computing',
  SOAI: 'AI',
  IOD: 'Institute of Design',
  SOICS: 'Indian Civil Services',
  SOES_ENTC: 'ENTC',
  SOAP_CIVIL: 'Architecture & Civil',
  SOVS: 'Vedic Sciences',
  SOFT: 'Food Tech',
  SOBSR: 'Bioengineering',
};

export function buildSeedSummary() {
  const analyticsById = Object.fromEntries(ANALYTICS_SCHOOLS.map((s) => [s.id, s]));
  const registrationById = Object.fromEntries(REGISTRATION_SCHOOLS.map((s) => [s.id, s]));
  const allSchoolIds = [
    ...new Set([
      ...ANALYTICS_SCHOOLS.map((s) => s.id),
      ...REGISTRATION_SCHOOLS.map((s) => s.id),
    ]),
  ];

  const schools = allSchoolIds.map((id) => {
    const analytics = analyticsById[id];
    const registration = registrationById[id];
    const programs = SCHOOL_PROGRAMS_MAP[id];

    return {
      id,
      code: registration?.code || analytics?.code || id,
      name: analytics?.name || registration?.name || id,
      shortName: analytics?.shortName || REGISTRATION_SHORT_NAMES[id] || id,
      enabledForRegistration: Boolean(registration),
      enabledForAnalytics: Boolean(analytics),
      hasCaseStudy: Boolean(analytics?.hasCaseStudy),
      departments: programs?.departments || null,
      courses: programs?.courses || null,
      samplePrograms: analytics?.samplePrograms || null,
    };
  });

  const competencies = DEFAULT_COMPETENCY_CONFIG.dimensions.map((dim, idx) => {
    const yearTargets = {};
    for (const year of [1, 2, 3, 4]) {
      yearTargets[year] = DEFAULT_COMPETENCY_CONFIG.yearTargets[year]?.[dim.id] ?? null;
    }

    return {
      id: dim.id,
      name: dim.name,
      shortName: dim.shortName,
      description: dim.description,
      weight: dim.weight,
      displayOrder: idx + 1,
      rubricBands: dim.rubricBands || null,
      yearTargets,
    };
  });

  return { schools, competencies, students: CASE_STUDY_STUDENTS };
}

async function seed() {
  const { schools, competencies, students } = buildSeedSummary();

  // 1. Schools (10 unique records covering 9 registration + 4 analytics Schools)
  for (const school of schools) {
    await prisma.school.upsert({
      where: { id: school.id },
      update: {
        code: school.code,
        name: school.name,
        shortName: school.shortName,
        enabledForRegistration: school.enabledForRegistration,
        enabledForAnalytics: school.enabledForAnalytics,
        hasCaseStudy: school.hasCaseStudy,
        departments: school.departments,
        courses: school.courses,
        samplePrograms: school.samplePrograms,
      },
      create: school,
    });
  }

  // 2. Seven Competency Dimensions
  for (const comp of competencies) {
    await prisma.competency.upsert({
      where: { id: comp.id },
      update: {
        name: comp.name,
        shortName: comp.shortName,
        description: comp.description,
        weight: comp.weight,
        displayOrder: comp.displayOrder,
        rubricBands: comp.rubricBands,
        yearTargets: comp.yearTargets,
      },
      create: comp,
    });
  }

  let assessmentsCount = 0;
  let resultsCount = 0;
  let pathwaysCount = 0;
  let activitiesCount = 0;

  // 3. Five Longitudinal Case-Study Students + Assessments + Results + Pathways + Activities
  for (const student of students) {
    const info = student.studentInfo;

    await prisma.student.upsert({
      where: { id: student.id },
      update: {
        enrollmentNo: info.enrollmentNo,
        name: info.name,
        program: info.program,
        cohort: info.cohort,
        mentorLabel: info.mentorLabel,
        careerTrack: info.careerTrack,
        careerInterests: info.careerInterests || null,
        isCaseStudy: true,
        isAlternativeJourney: Boolean(student.isAlternativeJourney),
        journeyBadge: student.journeyBadge || null,
        diagnosticSummary: student.initialBaseline?.diagnosticSummary || null,
        initialBaseline: student.initialBaseline || null,
        finalProfileSummary: student.finalProfileSummary || null,
        schoolId: info.schoolId,
      },
      create: {
        id: student.id,
        enrollmentNo: info.enrollmentNo,
        name: info.name,
        program: info.program,
        cohort: info.cohort,
        mentorLabel: info.mentorLabel,
        careerTrack: info.careerTrack,
        careerInterests: info.careerInterests || null,
        isCaseStudy: true,
        isAlternativeJourney: Boolean(student.isAlternativeJourney),
        journeyBadge: student.journeyBadge || null,
        diagnosticSummary: student.initialBaseline?.diagnosticSummary || null,
        initialBaseline: student.initialBaseline || null,
        finalProfileSummary: student.finalProfileSummary || null,
        schoolId: info.schoolId,
      },
    });

    const cumulativeCompletedTitles = [];

    for (const sem of student.semesters) {
      const overallScore = calculateWeightedScore(sem.scores, DEFAULT_COMPETENCY_CONFIG);
      const gaps = analyzeSkillGaps(
        sem.scores,
        sem.academicYear,
        DEFAULT_COMPETENCY_CONFIG
      );

      const assessment = await prisma.assessment.upsert({
        where: {
          studentId_semesterNumber: {
            studentId: student.id,
            semesterNumber: sem.semesterNumber,
          },
        },
        update: {
          academicYear: sem.academicYear,
          yearLabel: sem.yearLabel,
          semesterCode: sem.semesterCode,
          cycleLabel: sem.cycleLabel || null,
          assessmentType: 'SEMESTER',
          status: 'COMPLETED',
          sgpa: sem.sgpa ?? null,
          cgpa: sem.cgpa ?? null,
          overallScore,
          journeyStage: sem.journeyStage || null,
          assessmentSummary: sem.assessmentSummary || null,
          sportsEvidence: sem.sportsEvidence || null,
          careerEvidenceNote: sem.careerEvidenceNote || null,
          pathwayUpdate: sem.pathwayUpdate || null,
          completedInterventions: sem.completedInterventions || [],
          projectsAndAchievements: sem.projectsAndAchievements || [],
        },
        create: {
          studentId: student.id,
          semesterNumber: sem.semesterNumber,
          academicYear: sem.academicYear,
          yearLabel: sem.yearLabel,
          semesterCode: sem.semesterCode,
          cycleLabel: sem.cycleLabel || null,
          assessmentType: 'SEMESTER',
          status: 'COMPLETED',
          sgpa: sem.sgpa ?? null,
          cgpa: sem.cgpa ?? null,
          overallScore,
          journeyStage: sem.journeyStage || null,
          assessmentSummary: sem.assessmentSummary || null,
          sportsEvidence: sem.sportsEvidence || null,
          careerEvidenceNote: sem.careerEvidenceNote || null,
          pathwayUpdate: sem.pathwayUpdate || null,
          completedInterventions: sem.completedInterventions || [],
          projectsAndAchievements: sem.projectsAndAchievements || [],
        },
      });
      assessmentsCount += 1;

      for (const dimGap of gaps) {
        await prisma.assessmentResult.upsert({
          where: {
            assessmentId_competencyId: {
              assessmentId: assessment.id,
              competencyId: dimGap.dimensionId,
            },
          },
          update: {
            score: dimGap.score,
            targetScore: dimGap.target,
            gapPoints: dimGap.gap,
            proficiencyLevel: dimGap.level?.shortLabel || null,
            evidenceNote:
              dimGap.dimensionId === 'sports' ? sem.sportsEvidence || null : null,
          },
          create: {
            assessmentId: assessment.id,
            competencyId: dimGap.dimensionId,
            score: dimGap.score,
            targetScore: dimGap.target,
            gapPoints: dimGap.gap,
            proficiencyLevel: dimGap.level?.shortLabel || null,
            evidenceNote:
              dimGap.dimensionId === 'sports' ? sem.sportsEvidence || null : null,
          },
        });
        resultsCount += 1;
      }

      const pathway = await prisma.learningPathway.upsert({
        where: {
          studentId_semesterNumber: {
            studentId: student.id,
            semesterNumber: sem.semesterNumber,
          },
        },
        update: {
          schoolId: info.schoolId,
          title: `${sem.semesterCode} Personalized Development Pathway`,
          summary: sem.pathwayUpdate || null,
          recommendedFacultySessions: DEMO_FACULTY_SESSIONS,
        },
        create: {
          studentId: student.id,
          schoolId: info.schoolId,
          semesterNumber: sem.semesterNumber,
          title: `${sem.semesterCode} Personalized Development Pathway`,
          summary: sem.pathwayUpdate || null,
          recommendedFacultySessions: DEMO_FACULTY_SESSIONS,
        },
      });
      pathwaysCount += 1;

      // Historical completed interventions for this semester
      const semCompleted = sem.completedInterventions || [];
      for (let i = 0; i < semCompleted.length; i += 1) {
        const title = semCompleted[i];
        cumulativeCompletedTitles.push(title);
        const activityId = `seed-hist-${student.id}-s${sem.semesterNumber}-${i + 1}`;

        await prisma.learningActivity.upsert({
          where: { id: activityId },
          update: {
            pathwayId: pathway.id,
            studentId: student.id,
            title,
            sourceType: 'HISTORICAL',
            status: 'COMPLETED',
            enrolledSemester: sem.semesterNumber,
          },
          create: {
            id: activityId,
            pathwayId: pathway.id,
            studentId: student.id,
            title,
            sourceType: 'HISTORICAL',
            status: 'COMPLETED',
            enrolledSemester: sem.semesterNumber,
          },
        });
        activitiesCount += 1;
      }

      // Recommended gap-matched catalog interventions for this semester
      const recommended = recommendInterventions(
        gaps,
        info.schoolId,
        cumulativeCompletedTitles,
        PATHWAY_CATALOG,
        4
      );

      for (const rec of recommended) {
        const recActivityId = `seed-rec-${student.id}-s${sem.semesterNumber}-${rec.id}`;
        await prisma.learningActivity.upsert({
          where: { id: recActivityId },
          update: {
            pathwayId: pathway.id,
            studentId: student.id,
            competencyId: rec.dimensionId,
            catalogCode: rec.id,
            title: rec.title,
            format: rec.format,
            duration: rec.duration,
            sourceType: 'CATALOG_RECOMMENDED',
            status: 'RECOMMENDED',
            enrolledSemester: sem.semesterNumber,
          },
          create: {
            id: recActivityId,
            pathwayId: pathway.id,
            studentId: student.id,
            competencyId: rec.dimensionId,
            catalogCode: rec.id,
            title: rec.title,
            format: rec.format,
            duration: rec.duration,
            sourceType: 'CATALOG_RECOMMENDED',
            status: 'RECOMMENDED',
            enrolledSemester: sem.semesterNumber,
          },
        });
        activitiesCount += 1;
      }
    }
  }

  console.log(
    JSON.stringify(
      {
        seeded: true,
        counts: {
          schools: schools.length,
          competencies: competencies.length,
          students: students.length,
          assessments: assessmentsCount,
          assessmentResults: resultsCount,
          learningPathways: pathwaysCount,
          learningActivities: activitiesCount,
        },
      },
      null,
      2
    )
  );
}

const isCliRun =
  process.argv[1] &&
  import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop());

if (isCliRun) {
  seed()
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exitCode = 1;
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
