import { COLLEGE_FACULTY_SESSIONS } from '../data/mockPlatformData.js';

/**
 * Shared Competency Calculation Engine
 * Used consistently by both the Student Dashboard and Longitudinal Case Studies.
 * All scores, levels, readiness tiers, and recommendations are illustrative/configurable.
 */

export function hasAssessmentScores(scores) {
  return (
    Boolean(scores) &&
    typeof scores === 'object' &&
    Object.values(scores).some((val) => typeof val === 'number' && !Number.isNaN(val))
  );
}

export function getCompetencyLevel(score, config) {
  if (typeof score !== 'number' || Number.isNaN(score)) {
    return {
      id: 'pending',
      label: 'Pending Assessment',
      shortLabel: 'Not Assessed',
      badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
      isIllustrative: true,
    };
  }

  const levels = config?.proficiencyLevels || [];
  const matched =
    levels.find((lvl) => score >= lvl.minScore && score <= lvl.maxScore) ||
    levels[levels.length - 1];

  return matched
    ? { ...matched, isIllustrative: true }
    : { id: 'unknown', label: 'Unrated (Demo)', shortLabel: 'Unrated', badgeClass: 'bg-slate-100 text-slate-700', isIllustrative: true };
}

export function calculateWeightedScore(scores = {}, config) {
  const dimensions = config?.dimensions || [];
  let totalWeight = 0;
  let weightedSum = 0;

  for (const dim of dimensions) {
    const val = Number(scores[dim.id] ?? 0);
    const weight = Number(dim.weight ?? 0);
    weightedSum += val * weight;
    totalWeight += weight;
  }

  if (totalWeight <= 0) return 0;
  return Math.round(weightedSum / totalWeight);
}

export function analyzeSkillGaps(scores = {}, academicYear = 1, config) {
  const dimensions = config?.dimensions || [];
  const yearTargets = config?.yearTargets?.[academicYear] || config?.yearTargets?.[1] || {};
  const priorityThreshold = config?.rules?.priorityGapThreshold ?? 5;

  const analyzed = dimensions.map((dim) => {
    const score = Number(scores[dim.id] ?? 0);
    const target = Number(yearTargets[dim.id] ?? 70);
    const gap = Math.max(0, target - score);
    const deltaFromTarget = score - target;
    const level = getCompetencyLevel(score, config);

    let gapStatus = 'On Track';
    if (gap >= priorityThreshold) {
      gapStatus = 'Priority Gap';
    } else if (gap > 0) {
      gapStatus = 'Developing';
    }

    return {
      dimensionId: dim.id,
      name: dim.name,
      shortName: dim.shortName,
      score,
      target,
      gap,
      deltaFromTarget,
      gapStatus,
      level,
      isIllustrative: true,
    };
  });

  return analyzed.sort((a, b) => b.gap - a.gap);
}

export function identifyStrengthsAndImprovements(gapAnalysis = [], config) {
  const strengthMin = config?.rules?.strengthMinScore ?? 72;
  const priorityThreshold = config?.rules?.priorityGapThreshold ?? 5;

  const strengths = gapAnalysis
    .filter((item) => item.deltaFromTarget >= 0 || item.score >= strengthMin)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  const improvementAreas = gapAnalysis
    .filter((item) => item.gap > 0)
    .sort((a, b) => b.gap - a.gap)
    .slice(0, 3)
    .map((item) => ({
      ...item,
      isPriority: item.gap >= priorityThreshold,
    }));

  return { strengths, improvementAreas };
}

export function recommendInterventions(gapAnalysis = [], schoolId, completedTitles = [], catalog = [], maxItems = 4) {
  const gapsOnly = gapAnalysis.filter((item) => item.gap > 0);
  const targetOrder = (gapsOnly.length > 0 ? gapsOnly : [...gapAnalysis].sort((a, b) => a.score - b.score)).map(
    (item) => item.dimensionId
  );

  const completedSet = new Set(completedTitles.map((t) => String(t).toLowerCase()));
  const candidates = [];

  for (const dimId of targetOrder) {
    const matching = catalog.filter(
      (item) =>
        item.dimensionId === dimId &&
        (!schoolId || item.applicableSchools.includes(schoolId)) &&
        !completedSet.has(item.title.toLowerCase())
    );
    for (const item of matching) {
      if (!candidates.some((c) => c.id === item.id)) {
        const gapEntry = gapAnalysis.find((g) => g.dimensionId === dimId);
        candidates.push({
          ...item,
          linkedGapPoints: gapEntry?.gap ?? 0,
          linkedDimensionName: gapEntry?.name ?? dimId,
          isIllustrative: true,
        });
      }
      if (candidates.length >= maxItems) return candidates;
    }
  }

  return candidates;
}

export function calculateIllustrativeReadiness(scores = {}, academicYear = 1, cumulativeAchievements = 0, config) {
  const weighted = calculateWeightedScore(scores, config);
  const yearBonus = Math.min(6, academicYear * 1.5);
  const activityBonus = Math.min(6, cumulativeAchievements * 1);
  const readinessScore = Math.min(100, Math.round(weighted * 0.88 + yearBonus + activityBonus));

  const readyMin = config?.rules?.readinessReadyThreshold ?? 75;
  const devMin = config?.rules?.readinessDevelopingThreshold ?? 60;

  let tierLabel = 'Early Foundation (Illustrative)';
  if (readinessScore >= readyMin) {
    tierLabel = 'Placement-Ready Tier (Illustrative)';
  } else if (readinessScore >= devMin) {
    tierLabel = 'Developing Readiness (Illustrative)';
  }

  return {
    score: readinessScore,
    tierLabel,
    isIllustrative: true,
    note: 'Illustrative readiness estimate using configurable weights pending mentor approval.',
  };
}

export function compareSnapshots(fromSnapshot, toSnapshot, config) {
  const dimensions = config?.dimensions || [];
  if (!fromSnapshot || !toSnapshot) return null;

  const dimensionDeltas = dimensions.map((dim) => {
    const fromScore = Number(fromSnapshot.scores?.[dim.id] ?? 0);
    const toScore = Number(toSnapshot.scores?.[dim.id] ?? 0);
    return {
      dimensionId: dim.id,
      name: dim.name,
      shortName: dim.shortName,
      fromScore,
      toScore,
      delta: toScore - fromScore,
    };
  });

  return {
    fromSemester: fromSnapshot.semesterCode,
    toSemester: toSnapshot.semesterCode,
    overallDelta: toSnapshot.overallScore - fromSnapshot.overallScore,
    readinessDelta: toSnapshot.readiness.score - fromSnapshot.readiness.score,
    dimensionDeltas,
    isIllustrative: true,
  };
}

/**
 * Single Source of Truth Historical Snapshot Selector
 * Strictly slices student history up to `semesterNumber` so future projects/interventions
 * never leak into earlier historical views.
 */
export const CAREER_DIRECTION_CATALOG = [
  {
    id: 'career-swe-cloud',
    title: 'Software & Cloud Systems Engineering',
    schools: ['SOC'],
    interestTags: ['software', 'cloud', 'systems', 'dsa', 'backend'],
    coreDimensions: ['technical', 'problemSolving', 'domainKnowledge'],
    rationalePrefix:
      'Supported by applied programming, data-structures problem solving, and systems architecture deliverables.',
    advisoryNote:
      'Exploratory technical path based on semester coursework and project evidence — not a guarantee of placement or role offer.',
  },
  {
    id: 'career-applied-ai',
    title: 'Applied AI & Data Engineering',
    schools: ['SOC'],
    interestTags: ['ai', 'data', 'cloud', 'software'],
    coreDimensions: ['technical', 'problemSolving', 'domainKnowledge'],
    rationalePrefix:
      'Aligned with algorithmic reasoning, quantitative modeling, and software implementation milestones.',
    advisoryNote:
      'Exploratory technology path guided by assessed analytical and technical indicators — not a guarantee of employment.',
  },
  {
    id: 'career-tech-mgmt',
    title: 'Product & Technology Management',
    schools: ['SOC', 'SOBM'],
    interestTags: ['product', 'management', 'coordination', 'leadership', 'tech-mgmt'],
    coreDimensions: ['communication', 'leadership', 'problemSolving'],
    rationalePrefix:
      'Driven by cross-functional team coordination, stakeholder articulation, and structured problem decomposition.',
    advisoryNote:
      'Recommendations reflect demonstrated leadership and communication evidence alongside domain context — not a deterministic career assignment.',
  },
  {
    id: 'career-business-analysis',
    title: 'Business Analysis & Project Coordination',
    schools: ['SOC', 'SOBM'],
    interestTags: ['business-analysis', 'coordination', 'management', 'strategy', 'analytics'],
    coreDimensions: ['communication', 'problemSolving', 'leadership'],
    rationalePrefix:
      'Informed by requirements synthesis, team facilitation, and ability to bridge technical teams and stakeholders.',
    advisoryNote:
      'Exploratory career direction combining analytical evidence and student interests — not a guarantee of job placement.',
  },
  {
    id: 'career-biz-strategy',
    title: 'Corporate Strategy, Marketing & Business Development',
    schools: ['SOBM'],
    interestTags: ['marketing', 'strategy', 'business-dev', 'entrepreneurship', 'management'],
    coreDimensions: ['leadership', 'communication', 'domainKnowledge'],
    rationalePrefix:
      'Grounded in commercial case analysis, persuasive stakeholder presentations, and team initiative.',
    advisoryNote:
      'Exploratory management direction derived from semester assessments and case work — not a guarantee of placement.',
  },
  {
    id: 'career-hr-org',
    title: 'People Operations, HR & Organizational Leadership',
    schools: ['SOBM'],
    interestTags: ['hr', 'leadership', 'teamwork', 'entrepreneurship'],
    coreDimensions: ['communication', 'leadership', 'globalReadiness'],
    rationalePrefix:
      'Aligned with interpersonal communication, conflict resolution, and inclusive team collaboration evidence.',
    advisoryNote:
      'Exploratory leadership path supported by team and sports/co-curricular collaboration — not a guaranteed outcome.',
  },
  {
    id: 'career-ux-product',
    title: 'UI/UX & Product Design',
    schools: ['IOD'],
    interestTags: ['ux', 'ui', 'product-design', 'research', 'prototyping'],
    coreDimensions: ['domainKnowledge', 'problemSolving', 'communication'],
    rationalePrefix:
      'Backed by user-centered design research, iterative prototyping, and design rationale storytelling.',
    advisoryNote:
      'Exploratory design pathway based on studio critiques and project evidence — not a guarantee of industry placement.',
  },
  {
    id: 'career-creative-dir',
    title: 'Visual Communication & Creative Direction',
    schools: ['IOD'],
    interestTags: ['graphic', 'creative-direction', 'visual', 'brand'],
    coreDimensions: ['domainKnowledge', 'communication', 'leadership'],
    rationalePrefix:
      'Supported by visual craft, studio leadership, and brand experience systems.',
    advisoryNote:
      'Exploratory creative pathway guided by portfolio work and studio feedback — not a guaranteed career outcome.',
  },
  {
    id: 'career-civil-services',
    title: 'Civil Services Preparation (UPSC / MPSC) & Public Administration',
    schools: ['SOICS', 'SOC'],
    interestTags: ['civil-services', 'public-admin', 'policy', 'governance', 'upsc'],
    coreDimensions: ['communication', 'domainKnowledge', 'leadership'],
    rationalePrefix:
      'Aligned with constitutional/policy literacy, analytical essay articulation, public-affairs debate, and sustained personal discipline.',
    advisoryNote:
      'Preparatory direction based on study focus and demonstrated communication/reasoning — does NOT promise or guarantee UPSC/MPSC examination selection or employment.',
  },
  {
    id: 'career-public-policy',
    title: 'Public Policy Research & Governance Analytics',
    schools: ['SOICS', 'SOBM'],
    interestTags: ['policy', 'governance', 'research', 'public-admin'],
    coreDimensions: ['problemSolving', 'domainKnowledge', 'communication'],
    rationalePrefix:
      'Supported by policy brief synthesis, quantitative governance data evaluation, and structured argumentation.',
    advisoryNote:
      'Exploratory policy-research path grounded in semester evidence — not a guarantee of fellowship, admission, or employment.',
  },
];

export function generateCareerAlignment(
  student,
  currentSemRecord,
  gapAnalysis = [],
  recommendedInterventions = [],
  isAssessed = false
) {
  if (!isAssessed || !student || !currentSemRecord) {
    return {
      status: 'pending',
      directions: [],
      advisoryNote:
        'Complete an initial diagnostic or semester assessment to generate evidence-based career alignment recommendations.',
    };
  }

  const schoolId = student.studentInfo?.schoolId || '';
  const interests = (student.studentInfo?.careerInterests || []).map((t) =>
    String(t).toLowerCase()
  );
  const semesterNum = currentSemRecord.semesterNumber || 1;
  const semesterPhaseLabel =
    semesterNum <= 2
      ? 'Early Foundation Exploration'
      : semesterNum <= 4
        ? 'Developing Specialization'
        : semesterNum <= 6
          ? 'Pre-Graduation Alignment'
          : 'Graduation Career Readiness';

  const gapMap = Object.fromEntries(gapAnalysis.map((g) => [g.dimensionId, g]));

  const scoredDirections = CAREER_DIRECTION_CATALOG.filter(
    (dir) =>
      dir.schools.includes(schoolId) ||
      dir.interestTags.some((tag) => interests.includes(tag))
  ).map((dir) => {
    const coreEntries = dir.coreDimensions.map((id) => gapMap[id]).filter(Boolean);
    const coreMean =
      coreEntries.length > 0
        ? coreEntries.reduce((sum, g) => sum + (g.score ?? 0), 0) / coreEntries.length
        : 0;
    const interestMatches = dir.interestTags.filter((tag) =>
      interests.includes(tag)
    ).length;
    const schoolMatchBonus = dir.schools.includes(schoolId) ? 10 : 0;
    const rankScore = Math.round(coreMean + interestMatches * 8 + schoolMatchBonus);

    const supportingStrengths = [...coreEntries]
      .sort((a, b) => (b.score ?? 0) - (a.score ?? 0))
      .map((entry) => ({
        dimensionId: entry.dimensionId,
        name: entry.name,
        score: entry.score,
        level: entry.level?.shortLabel || '',
      }));

    const relevantGaps = gapAnalysis
      .filter((g) => (g.gap ?? 0) > 0 && (dir.coreDimensions.includes(g.dimensionId) || g.gap >= 5))
      .slice(0, 3)
      .map((g) => ({
        dimensionId: g.dimensionId,
        name: g.name,
        score: g.score,
        target: g.target,
        gap: g.gap,
      }));

    const matchedInterventions = recommendedInterventions
      .filter(
        (rec) =>
          dir.coreDimensions.includes(rec.dimensionId) ||
          relevantGaps.some((g) => g.dimensionId === rec.dimensionId)
      )
      .slice(0, 2)
      .map((rec) => rec.title);

    const suggestedNextSteps =
      matchedInterventions.length > 0
        ? matchedInterventions
        : currentSemRecord.pathwayUpdate
          ? [currentSemRecord.pathwayUpdate]
          : ['Continue semester project deliverables and mentor reviews.'];

    const evidenceContext =
      currentSemRecord.careerEvidenceNote || currentSemRecord.assessmentSummary;

    return {
      id: dir.id,
      title: dir.title,
      rankScore,
      stageContext: semesterPhaseLabel,
      whySuggested: `${dir.rationalePrefix} ${evidenceContext}`,
      supportingStrengths,
      relevantGaps,
      suggestedNextSteps,
      advisoryNote: dir.advisoryNote,
      isIllustrative: true,
    };
  });

  scoredDirections.sort((a, b) => b.rankScore - a.rankScore);

  return {
    status: 'ready',
    stageContext: semesterPhaseLabel,
    directions: scoredDirections.slice(0, 3),
    advisoryNote:
      'Career alignment recommendations synthesize observed competency scores, semester evidence, and declared student interests. They do not guarantee suitability, admission, employment, or examination success.',
  };
}

export function getHistoricalSnapshot(student, semesterNumber, config, catalog = []) {
  if (!student || !Array.isArray(student.semesters) || student.semesters.length === 0) {
    return null;
  }

  const clampedSem = Math.max(1, Math.min(student.semesters.length, Number(semesterNumber) || 1));
  const historicalSemesters = student.semesters.filter((s) => s.semesterNumber <= clampedSem);
  const currentSemRecord = historicalSemesters[historicalSemesters.length - 1];
  const previousSemRecord =
    historicalSemesters.length > 1 ? historicalSemesters[historicalSemesters.length - 2] : null;

  const isAssessed = hasAssessmentScores(currentSemRecord.scores);
  const yearTargets = config?.yearTargets?.[currentSemRecord.academicYear] || config?.yearTargets?.[1] || {};

  const overallScore = isAssessed
    ? calculateWeightedScore(currentSemRecord.scores, config)
    : null;
  const overallLevel = getCompetencyLevel(overallScore, config);

  const gapAnalysis = isAssessed
    ? analyzeSkillGaps(currentSemRecord.scores, currentSemRecord.academicYear, config)
    : (config?.dimensions || []).map((dim) => ({
        dimensionId: dim.id,
        name: dim.name,
        shortName: dim.shortName,
        score: null,
        target: Number(yearTargets[dim.id] ?? 60),
        gap: null,
        deltaFromTarget: null,
        gapStatus: 'Pending Assessment',
        level: getCompetencyLevel(null, config),
        isIllustrative: true,
      }));

  const { strengths, improvementAreas } = isAssessed
    ? identifyStrengthsAndImprovements(gapAnalysis, config)
    : { strengths: [], improvementAreas: [] };

  const cumulativeInterventions = historicalSemesters.flatMap((sem) =>
    sem.completedInterventions.map((title) => ({
      semesterCode: sem.semesterCode,
      semesterNumber: sem.semesterNumber,
      title,
    }))
  );

  const cumulativeProjectsAndAchievements = historicalSemesters.flatMap((sem) =>
    sem.projectsAndAchievements.map((item) => ({
      ...item,
      semesterCode: sem.semesterCode,
      semesterNumber: sem.semesterNumber,
    }))
  );

  const recommendedInterventions = isAssessed
    ? recommendInterventions(
        gapAnalysis,
        student.studentInfo.schoolId,
        cumulativeInterventions.map((i) => i.title),
        catalog,
        4
      )
    : [];

  const readiness = isAssessed
    ? calculateIllustrativeReadiness(
        currentSemRecord.scores,
        currentSemRecord.academicYear,
        cumulativeProjectsAndAchievements.length,
        config
      )
    : {
        score: null,
        tierLabel: 'Pending Assessment',
        isIllustrative: true,
        note: 'Competency assessment not yet completed for this student.',
      };

  const careerAlignment = generateCareerAlignment(
    student,
    currentSemRecord,
    gapAnalysis,
    recommendedInterventions,
    isAssessed
  );

  return {
    isIllustrative: true,
    isAssessed,
    studentId: student.id,
    isNewRegistration: Boolean(student.isNewRegistration),
    registrationData: student.registrationData || null,
    freshersProfile: student.freshersProfile || null,
    pendingMentorConfirmation: Boolean(config?.pendingMentorConfirmation),
    studentInfo: student.studentInfo,
    initialBaseline: student.initialBaseline,
    semesterNumber: currentSemRecord.semesterNumber,
    academicYear: currentSemRecord.academicYear,
    yearLabel: currentSemRecord.yearLabel,
    semesterCode: currentSemRecord.semesterCode,
    cycleLabel: currentSemRecord.cycleLabel,
    sgpa: currentSemRecord.sgpa,
    cgpa: currentSemRecord.cgpa,
    journeyStage: currentSemRecord.journeyStage,
    scores: currentSemRecord.scores,
    previousScores: previousSemRecord ? previousSemRecord.scores : student.initialBaseline?.scores || null,
    overallScore,
    overallLevel,
    gapAnalysis,
    strengths,
    improvementAreas,
    recommendedInterventions,
    recommendedFacultySessions: !student.isNewRegistration ? COLLEGE_FACULTY_SESSIONS : [],
    assessmentStatus:
      currentSemRecord.assessmentStatus || (isAssessed ? 'Completed' : 'Not Started'),
    submittedAt: currentSemRecord.submittedAt || null,
    semesterInterventions: currentSemRecord.completedInterventions,
    cumulativeInterventions,
    semesterProjectsAndAchievements: currentSemRecord.projectsAndAchievements,
    cumulativeProjectsAndAchievements,
    assessmentSummary: currentSemRecord.assessmentSummary,
    pathwayUpdate: currentSemRecord.pathwayUpdate,
    sportsEvidence: currentSemRecord.sportsEvidence || null,
    readiness,
    careerAlignment,
    timelineSemesters: historicalSemesters.map((s) => ({
      semesterNumber: s.semesterNumber,
      semesterCode: s.semesterCode,
      academicYear: s.academicYear,
      sgpa: s.sgpa,
      cgpa: s.cgpa,
      overallScore: hasAssessmentScores(s.scores) ? calculateWeightedScore(s.scores, config) : null,
      scores: s.scores,
    })),
    isFinalProfileAvailable: clampedSem === 8,
    finalProfileSummary: clampedSem === 8 ? student.finalProfileSummary : null,
  };
}

/**
 * Institutional Analytics Aggregator (Phase 6)
 * Computes all University, School, Distribution, and Skill-Gap summaries directly
 * from the active student records and configurable competency rules.
 */
export function computeInstitutionalSummary(
  students = [],
  schools = [],
  semesterNumber = 6,
  config,
  catalog = []
) {
  const snapshots = students
    .map((student) => getHistoricalSnapshot(student, semesterNumber, config, catalog))
    .filter(Boolean);

  const count = snapshots.length;
  const avgOverallScore =
    count > 0
      ? Math.round(snapshots.reduce((sum, s) => sum + s.overallScore, 0) / count)
      : 0;
  const avgReadinessScore =
    count > 0
      ? Math.round(snapshots.reduce((sum, s) => sum + s.readiness.score, 0) / count)
      : 0;

  // Proficiency level distribution
  const proficiencyDistribution = (config?.proficiencyLevels || []).map((lvl) => ({
    id: lvl.id,
    name: lvl.shortLabel,
    label: lvl.label,
    count: snapshots.filter((s) => s.overallLevel.id === lvl.id).length,
  }));

  // Dimension averages & gap counts across detailed students
  const dimensionSummary = (config?.dimensions || []).map((dim) => {
    const scoresForDim = snapshots.map((s) => Number(s.scores?.[dim.id] ?? 0));
    const gapsForDim = snapshots.map((s) => {
      const entry = s.gapAnalysis.find((g) => g.dimensionId === dim.id);
      return entry?.gap ?? 0;
    });
    const avgScore =
      scoresForDim.length > 0
        ? Math.round(scoresForDim.reduce((a, b) => a + b, 0) / scoresForDim.length)
        : 0;
    const avgGap =
      gapsForDim.length > 0
        ? Math.round((gapsForDim.reduce((a, b) => a + b, 0) / gapsForDim.length) * 10) / 10
        : 0;
    const studentsWithGap = gapsForDim.filter((g) => g > 0).length;

    return {
      dimensionId: dim.id,
      name: dim.name,
      shortName: dim.shortName,
      avgScore,
      avgGap,
      studentsWithGap,
    };
  });

  const commonSkillGaps = [...dimensionSummary]
    .filter((d) => d.studentsWithGap > 0 || d.avgGap > 0)
    .sort((a, b) => b.avgGap - a.avgGap || b.studentsWithGap - a.studentsWithGap);

  // Semester-wise trend up to selected semester
  const clampedSem = Math.max(1, Math.min(8, Number(semesterNumber) || 1));
  const semesterTrends = [];
  for (let sem = 1; sem <= clampedSem; sem += 1) {
    const semSnaps = students
      .map((st) => getHistoricalSnapshot(st, sem, config, catalog))
      .filter(Boolean);
    const meanScore =
      semSnaps.length > 0
        ? Math.round(semSnaps.reduce((acc, s) => acc + s.overallScore, 0) / semSnaps.length)
        : 0;
    const meanReadiness =
      semSnaps.length > 0
        ? Math.round(semSnaps.reduce((acc, s) => acc + s.readiness.score, 0) / semSnaps.length)
        : 0;

    semesterTrends.push({
      semesterNumber: sem,
      semesterCode: semSnaps[0]?.semesterCode || `Sem ${sem}`,
      avgOverallScore: meanScore,
      avgReadinessScore: meanReadiness,
    });
  }

  // School-wise summaries across all 6 configured Schools
  const schoolSummaries = schools.map((school) => {
    const schoolSnapshots = snapshots.filter(
      (s) => s.studentInfo.schoolId === school.id
    );
    const schoolStudents = students.filter(
      (st) => st.studentInfo.schoolId === school.id
    );
    const schoolTrainings = catalog.filter((item) =>
      item.applicableSchools.includes(school.id)
    );

    if (schoolSnapshots.length === 0) {
      return {
        ...school,
        detailedRecordCount: 0,
        avgScore: null,
        avgReadiness: null,
        topGap: null,
        snapshots: [],
        semesterHistory: [],
        trainingRequirements: schoolTrainings,
      };
    }

    const schoolAvg = Math.round(
      schoolSnapshots.reduce((acc, s) => acc + s.overallScore, 0) / schoolSnapshots.length
    );
    const schoolReadiness = Math.round(
      schoolSnapshots.reduce((acc, s) => acc + s.readiness.score, 0) / schoolSnapshots.length
    );
    const allSchoolGaps = schoolSnapshots
      .flatMap((s) => s.improvementAreas || [])
      .sort((a, b) => (b.gap ?? 0) - (a.gap ?? 0));
    const topGap = allSchoolGaps[0] || null;

    return {
      ...school,
      detailedRecordCount: schoolStudents.length,
      avgScore: schoolAvg,
      avgReadiness: schoolReadiness,
      topGap,
      snapshots: schoolSnapshots,
      semesterHistory: schoolSnapshots[0]?.timelineSemesters || [],
      trainingRequirements: schoolTrainings,
    };
  });

  // Intervention demand based on active gaps across cohorts
  const interventionDemand = catalog
    .map((item) => {
      const affectedCount = snapshots.filter((s) => {
        const dimGap = s.gapAnalysis.find((g) => g.dimensionId === item.dimensionId);
        return (
          item.applicableSchools.includes(s.studentInfo.schoolId) &&
          dimGap &&
          dimGap.gap > 0
        );
      }).length;

      return {
        ...item,
        affectedDemoStudents: affectedCount,
      };
    })
    .filter((item) => item.affectedDemoStudents > 0)
    .sort((a, b) => b.affectedDemoStudents - a.affectedDemoStudents);

  return {
    isIllustrative: true,
    totalDetailedStudents: count,
    configuredSchoolsCount: schools.length,
    avgOverallScore,
    avgReadinessScore,
    snapshots,
    proficiencyDistribution,
    dimensionSummary,
    commonSkillGaps,
    semesterTrends,
    schoolSummaries,
    interventionDemand,
  };
}

/**
 * Matches a student's historical snapshot against an illustrative opportunity's
 * required competencies and minimum readiness threshold.
 */
export function matchOpportunityToStudent(snapshot, opportunity, config) {
  if (!snapshot || !opportunity) return null;

  const isSchoolEligible = opportunity.eligibleSchools.includes(
    snapshot.studentInfo.schoolId
  );
  const reqEntries = Object.entries(opportunity.requiredDimensions || {});
  const dimensionChecks = reqEntries.map(([dimId, requiredScore]) => {
    const dimMeta = config?.dimensions?.find((d) => d.id === dimId);
    const currentScore = Number(snapshot.scores?.[dimId] ?? 0);
    const gap = Math.max(0, requiredScore - currentScore);
    return {
      dimensionId: dimId,
      name: dimMeta?.name || dimId,
      shortName: dimMeta?.shortName || dimId,
      currentScore,
      requiredScore,
      gap,
      met: gap === 0,
    };
  });

  const readinessMet = snapshot.readiness.score >= (opportunity.minReadinessScore ?? 70);
  const readinessGap = Math.max(
    0,
    (opportunity.minReadinessScore ?? 70) - snapshot.readiness.score
  );

  const metDims = dimensionChecks.filter((d) => d.met).length;
  const totalChecks = dimensionChecks.length + 1;
  const matchPercent = Math.round(
    ((metDims + (readinessMet ? 1 : 0)) / Math.max(1, totalChecks)) * 100
  );

  let matchStatus = 'Needs Upskilling (Demo)';
  if (isSchoolEligible && readinessMet && metDims === dimensionChecks.length) {
    matchStatus = 'Strong Match (Illustrative)';
  } else if (isSchoolEligible && matchPercent >= 50) {
    matchStatus = 'Partial Match (Demo)';
  } else if (!isSchoolEligible) {
    matchStatus = 'Other School Track';
  }

  return {
    isSchoolEligible,
    readinessMet,
    readinessGap,
    dimensionChecks,
    missingDimensions: dimensionChecks.filter((d) => !d.met),
    matchPercent,
    matchStatus,
    isIllustrative: true,
  };
}

/**
 * Training & Placement Analytics Aggregator (Phase 7)
 * Reuses computeInstitutionalSummary and derives readiness tiers,
 * training requirements, and internship-ready counts without duplicating logic.
 */
export function computeTnpSummary(
  students = [],
  schools = [],
  semesterNumber = 6,
  config,
  catalog = [],
  tnpPrograms = [],
  tnpEnrollments = {}
) {
  const base = computeInstitutionalSummary(
    students,
    schools,
    semesterNumber,
    config,
    catalog
  );

  const readyThreshold = config?.rules?.readinessReadyThreshold ?? 75;
  const developingThreshold = config?.rules?.readinessDevelopingThreshold ?? 60;

  const readinessTiers = [
    {
      id: 'ready',
      name: 'Placement-Ready Tier',
      count: base.snapshots.filter((s) => s.readiness.score >= readyThreshold).length,
    },
    {
      id: 'developing',
      name: 'Developing Readiness',
      count: base.snapshots.filter(
        (s) => s.readiness.score >= developingThreshold && s.readiness.score < readyThreshold
      ).length,
    },
    {
      id: 'foundation',
      name: 'Early Foundation',
      count: base.snapshots.filter((s) => s.readiness.score < developingThreshold).length,
    },
  ];

  const studentsNeedingTraining = base.snapshots.filter(
    (s) => s.improvementAreas.length > 0
  );

  const internshipReadyCount = base.snapshots.filter(
    (s) => s.readiness.score >= 65 && s.semesterNumber >= 4
  ).length;

  const programParticipation = tnpPrograms.map((prog) => {
    const enrolledList = tnpEnrollments[prog.id] || [];
    const completedCount = enrolledList.filter(
      (e) => e.status === 'Completed (Demo)'
    ).length;
    return {
      ...prog,
      enrolledList,
      enrolledCount: enrolledList.length,
      completedCount,
    };
  });

  const totalProgramEnrollments = programParticipation.reduce(
    (sum, p) => sum + p.enrolledCount,
    0
  );
  const totalProgramCompletions = programParticipation.reduce(
    (sum, p) => sum + p.completedCount,
    0
  );

  return {
    ...base,
    isIllustrative: true,
    readinessTiers,
    placementReadyCount: readinessTiers[0].count,
    studentsNeedingTrainingCount: studentsNeedingTraining.length,
    studentsNeedingTraining,
    internshipReadyCount,
    programParticipation,
    totalProgramEnrollments,
    totalProgramCompletions,
  };
}
