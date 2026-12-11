/**
 * Configurable Competency Framework Defaults
 * NOTE: All dimensions, proficiency levels, weights, and thresholds are illustrative
 * demo defaults and remain configurable pending formal confirmation from the project mentor.
 */
export const DEFAULT_COMPETENCY_CONFIG = {
  isIllustrative: true,
  pendingMentorConfirmation: true,
  policyNotice:
    'Configurable illustrative defaults — competency dimensions, levels, weights, and thresholds await project mentor confirmation.',

  dimensions: [
    {
      id: 'technical',
      name: 'Technical Skills',
      shortName: 'Technical',
      description: 'Applied tooling, engineering/studio execution, and digital proficiency.',
      weight: 0.22,
    },
    {
      id: 'communication',
      name: 'Communication',
      shortName: 'Communication',
      description: 'Structured written, verbal, presentation, and stakeholder articulation.',
      weight: 0.16,
    },
    {
      id: 'problemSolving',
      name: 'Problem Solving',
      shortName: 'Problem Solving',
      description: 'Analytical reasoning, debugging, experimental design, and structured synthesis.',
      weight: 0.2,
    },
    {
      id: 'leadership',
      name: 'Leadership',
      shortName: 'Leadership',
      description: 'Team ownership, initiative, peer mentoring, and conflict resolution.',
      weight: 0.14,
    },
    {
      id: 'domainKnowledge',
      name: 'Domain Knowledge',
      shortName: 'Domain',
      description: 'Core disciplinary concepts, standards, and applied subject depth.',
      weight: 0.18,
    },
    {
      id: 'globalReadiness',
      name: 'Global Readiness',
      shortName: 'Global',
      description: 'Industry standards, cross-cultural fluency, ethics, and adaptability.',
      weight: 0.1,
    },
  ],

  proficiencyLevels: [
    {
      id: 'foundation',
      label: 'Foundation (Demo)',
      shortLabel: 'Foundation',
      minScore: 0,
      maxScore: 54,
      badgeClass: 'bg-rose-50 text-rose-800 border-rose-200',
    },
    {
      id: 'developing',
      label: 'Developing (Demo)',
      shortLabel: 'Developing',
      minScore: 55,
      maxScore: 69,
      badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    },
    {
      id: 'proficient',
      label: 'Proficient (Demo)',
      shortLabel: 'Proficient',
      minScore: 70,
      maxScore: 84,
      badgeClass: 'bg-mit-violet-50 text-mit-purple-800 border-mit-violet-100',
    },
    {
      id: 'advanced',
      label: 'Advanced (Demo)',
      shortLabel: 'Advanced',
      minScore: 85,
      maxScore: 100,
      badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    },
  ],

  // Target competency score benchmarks per academic year (Years 1–4)
  yearTargets: {
    1: {
      technical: 60,
      communication: 60,
      problemSolving: 62,
      leadership: 55,
      domainKnowledge: 60,
      globalReadiness: 55,
    },
    2: {
      technical: 68,
      communication: 66,
      problemSolving: 70,
      leadership: 64,
      domainKnowledge: 68,
      globalReadiness: 62,
    },
    3: {
      technical: 76,
      communication: 74,
      problemSolving: 76,
      leadership: 72,
      domainKnowledge: 76,
      globalReadiness: 70,
    },
    4: {
      technical: 82,
      communication: 80,
      problemSolving: 82,
      leadership: 78,
      domainKnowledge: 82,
      globalReadiness: 76,
    },
  },

  rules: {
    priorityGapThreshold: 5, // Gap >= 5 points below year target triggers priority improvement flag
    strengthMinScore: 72, // Score >= 72 and meeting/near target counts as strength
    readinessReadyThreshold: 75, // Illustrative placement readiness threshold
    readinessDevelopingThreshold: 60,
  },
};
