import { SCHOOL_BY_ID } from '../config/schoolsConfig.js';

/**
 * Adapts Prisma `School` rows from `GET /api/schools?analytics=true`
 * into the shape expected by `ANALYTICS_SCHOOLS` / `EcosystemContext.schools`.
 */
export function adaptApiSchoolsToAnalytics(apiSchools = [], fallbackSchools = []) {
  if (!Array.isArray(apiSchools) || apiSchools.length === 0) {
    return fallbackSchools;
  }

  const orderMap = new Map(fallbackSchools.map((s, idx) => [s.id, idx]));

  const adapted = apiSchools
    .filter((s) => s.enabledForAnalytics)
    .map((s) => {
      const fallback = SCHOOL_BY_ID[s.id];
      return {
        id: s.id,
        code: s.code,
        name: s.name,
        shortName: s.shortName || fallback?.shortName || s.code,
        hasCaseStudy: Boolean(s.hasCaseStudy),
        caseStudyStudentId: fallback?.caseStudyStudentId || null,
        caseStudyStudentIds: fallback?.caseStudyStudentIds || [],
        samplePrograms: Array.isArray(s.samplePrograms)
          ? s.samplePrograms
          : fallback?.samplePrograms || [],
        isIllustrative: true,
        dataSource: 'neon',
      };
    });

  if (adapted.length === 0) {
    return fallbackSchools;
  }

  return adapted.sort((a, b) => {
    const idxA = orderMap.has(a.id) ? orderMap.get(a.id) : 999;
    const idxB = orderMap.has(b.id) ? orderMap.get(b.id) : 999;
    return idxA - idxB;
  });
}

/**
 * Adapts Prisma `Competency` rows from `GET /api/competencies`
 * into the shape expected by `DEFAULT_COMPETENCY_CONFIG` and `competencyEngine.js`,
 * preserving `proficiencyLevels` and `rules` from `baseConfig`.
 */
export function adaptApiCompetenciesToConfig(apiCompetencies = [], baseConfig) {
  if (!Array.isArray(apiCompetencies) || apiCompetencies.length === 0) {
    return baseConfig;
  }

  const sorted = [...apiCompetencies].sort(
    (a, b) => Number(a.displayOrder ?? 0) - Number(b.displayOrder ?? 0)
  );

  const baseDimMap = Object.fromEntries(
    (baseConfig?.dimensions || []).map((d) => [d.id, d])
  );

  const dimensions = sorted.map((comp) => ({
    id: comp.id,
    name: comp.name,
    shortName: comp.shortName,
    description: comp.description ?? baseDimMap[comp.id]?.description ?? '',
    weight: Number(comp.weight),
    ...(comp.rubricBands ? { rubricBands: comp.rubricBands } : {}),
  }));

  const yearTargets = {};
  for (const year of [1, 2, 3, 4]) {
    const fallbackYearTargets = baseConfig?.yearTargets?.[year] || {};
    const mergedYear = { ...fallbackYearTargets };
    for (const comp of sorted) {
      const dbTarget = comp.yearTargets?.[year] ?? comp.yearTargets?.[String(year)];
      if (typeof dbTarget === 'number' && !Number.isNaN(dbTarget)) {
        mergedYear[comp.id] = dbTarget;
      }
    }
    yearTargets[year] = mergedYear;
  }

  return {
    ...baseConfig,
    dimensions,
    yearTargets,
  };
}

/**
 * Adapts a relational Prisma `Student` detail payload from `GET /api/students/:id`
 * into the exact shape required by `getHistoricalSnapshot()` and Student Portal pages.
 */
export function adaptApiStudentDetail(dbStudent) {
  if (!dbStudent || !dbStudent.id) return null;

  const schoolName =
    dbStudent.school?.name ||
    SCHOOL_BY_ID[dbStudent.schoolId]?.name ||
    'School Not Selected (Optional)';

  const assessments = Array.isArray(dbStudent.assessments)
    ? [...dbStudent.assessments].sort((a, b) => a.semesterNumber - b.semesterNumber)
    : [];

  const pathwaysBySemester = Object.fromEntries(
    (Array.isArray(dbStudent.learningPathways) ? dbStudent.learningPathways : []).map(
      (lp) => [lp.semesterNumber, lp]
    )
  );

  const semesters = assessments.map((assessment) => {
    const results = Array.isArray(assessment.results) ? assessment.results : [];
    const scores =
      results.length > 0
        ? Object.fromEntries(results.map((r) => [r.competencyId, Number(r.score)]))
        : null;

    const statusLabel =
      assessment.status === 'COMPLETED'
        ? 'Completed'
        : assessment.status === 'NOT_STARTED'
          ? 'Not Started'
          : assessment.status || 'Completed';

    return {
      semesterNumber: assessment.semesterNumber,
      academicYear: assessment.academicYear,
      yearLabel: assessment.yearLabel,
      semesterCode: assessment.semesterCode,
      cycleLabel: assessment.cycleLabel || '',
      sgpa: assessment.sgpa ?? null,
      cgpa: assessment.cgpa ?? null,
      journeyStage: assessment.journeyStage || '',
      scores,
      assessmentStatus: statusLabel,
      submittedAt: assessment.submittedAt || null,
      assessmentSummary: assessment.assessmentSummary || '',
      sportsEvidence: assessment.sportsEvidence || null,
      careerEvidenceNote: assessment.careerEvidenceNote || null,
      completedInterventions: Array.isArray(assessment.completedInterventions)
        ? assessment.completedInterventions
        : [],
      projectsAndAchievements: Array.isArray(assessment.projectsAndAchievements)
        ? assessment.projectsAndAchievements
        : [],
      pathwayUpdate: assessment.pathwayUpdate || '',
    };
  });

  const semesterFacultySessions = {};
  for (const [semKey, pathway] of Object.entries(pathwaysBySemester)) {
    if (
      Array.isArray(pathway?.recommendedFacultySessions) &&
      pathway.recommendedFacultySessions.length > 0
    ) {
      semesterFacultySessions[Number(semKey)] = pathway.recommendedFacultySessions;
    }
  }

  return {
    id: dbStudent.id,
    dataSource: 'neon',
    isIllustrative: Boolean(dbStudent.isCaseStudy),
    isNewRegistration: !dbStudent.isCaseStudy,
    isAlternativeJourney: Boolean(dbStudent.isAlternativeJourney),
    journeyBadge: dbStudent.journeyBadge || undefined,
    studentInfo: {
      name: dbStudent.name,
      enrollmentNo: dbStudent.enrollmentNo || dbStudent.registrationCode || dbStudent.id,
      schoolId: dbStudent.schoolId || '',
      schoolName,
      department: dbStudent.department || '',
      program: dbStudent.program || 'Program Not Selected (Optional)',
      cohort: dbStudent.cohort || '',
      mentorLabel: dbStudent.mentorLabel || '',
      careerTrack: dbStudent.careerTrack || '',
      careerInterests: Array.isArray(dbStudent.careerInterests)
        ? dbStudent.careerInterests
        : [],
    },
    initialBaseline: dbStudent.initialBaseline || {
      registrationDate: null,
      recommendedSchoolId: dbStudent.schoolId || null,
      diagnosticSummary: dbStudent.diagnosticSummary || '',
      scores: null,
    },
    semesters,
    semesterFacultySessions,
    finalProfileSummary: dbStudent.finalProfileSummary || null,
  };
}
