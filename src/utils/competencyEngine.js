/**
 * Shared Competency Calculation Engine
 * Used consistently by both the Student Dashboard and Longitudinal Case Studies.
 * All scores, levels, readiness tiers, and recommendations are illustrative/configurable.
 */

export function getCompetencyLevel(score, config) {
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
export function getHistoricalSnapshot(student, semesterNumber, config, catalog = []) {
  if (!student || !Array.isArray(student.semesters) || student.semesters.length === 0) {
    return null;
  }

  const clampedSem = Math.max(1, Math.min(student.semesters.length, Number(semesterNumber) || 1));
  const historicalSemesters = student.semesters.filter((s) => s.semesterNumber <= clampedSem);
  const currentSemRecord = historicalSemesters[historicalSemesters.length - 1];
  const previousSemRecord =
    historicalSemesters.length > 1 ? historicalSemesters[historicalSemesters.length - 2] : null;

  const overallScore = calculateWeightedScore(currentSemRecord.scores, config);
  const overallLevel = getCompetencyLevel(overallScore, config);
  const gapAnalysis = analyzeSkillGaps(currentSemRecord.scores, currentSemRecord.academicYear, config);
  const { strengths, improvementAreas } = identifyStrengthsAndImprovements(gapAnalysis, config);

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

  const recommendedInterventions = recommendInterventions(
    gapAnalysis,
    student.studentInfo.schoolId,
    cumulativeInterventions.map((i) => i.title),
    catalog,
    4
  );

  const readiness = calculateIllustrativeReadiness(
    currentSemRecord.scores,
    currentSemRecord.academicYear,
    cumulativeProjectsAndAchievements.length,
    config
  );

  return {
    isIllustrative: true,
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
    previousScores: previousSemRecord ? previousSemRecord.scores : student.initialBaseline.scores,
    overallScore,
    overallLevel,
    gapAnalysis,
    strengths,
    improvementAreas,
    recommendedInterventions,
    semesterInterventions: currentSemRecord.completedInterventions,
    cumulativeInterventions,
    semesterProjectsAndAchievements: currentSemRecord.projectsAndAchievements,
    cumulativeProjectsAndAchievements,
    assessmentSummary: currentSemRecord.assessmentSummary,
    pathwayUpdate: currentSemRecord.pathwayUpdate,
    readiness,
    timelineSemesters: historicalSemesters.map((s) => ({
      semesterNumber: s.semesterNumber,
      semesterCode: s.semesterCode,
      academicYear: s.academicYear,
      sgpa: s.sgpa,
      cgpa: s.cgpa,
      overallScore: calculateWeightedScore(s.scores, config),
      scores: s.scores,
    })),
    isFinalProfileAvailable: clampedSem === 8,
    finalProfileSummary: clampedSem === 8 ? student.finalProfileSummary : null,
  };
}
