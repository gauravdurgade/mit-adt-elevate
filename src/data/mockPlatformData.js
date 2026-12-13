/**
 * Centralized Illustrative Platform Data
 * Strictly demo/illustrative records with generic fictional role labels (no real faculty names).
 */

export const PATHWAY_CATALOG = [
  {
    id: 'int-tech-cloud',
    title: 'Cloud, Systems & Data Pipeline Essentials',
    dimensionId: 'technical',
    applicableSchools: ['SOC', 'SOAI'],
    duration: '18 hrs',
    format: 'Hands-on Lab (Demo)',
    isIllustrative: true,
  },
  {
    id: 'int-tech-analytics',
    title: 'Spreadsheet Modeling, BI & Civic Data Literacy',
    dimensionId: 'technical',
    applicableSchools: ['SOBM', 'SOICS', 'SOC'],
    duration: '16 hrs',
    format: 'Applied Analytics Lab (Demo)',
    isIllustrative: true,
  },
  {
    id: 'int-tech-proto',
    title: 'Design Tokens & Interactive Prototyping',
    dimensionId: 'technical',
    applicableSchools: ['IOD', 'SOC'],
    duration: '16 hrs',
    format: 'Design Lab (Demo)',
    isIllustrative: true,
  },
  {
    id: 'int-comm-tech',
    title: 'Structured Communication, Debate & Demo Clinic',
    dimensionId: 'communication',
    applicableSchools: ['SOC', 'SOBM', 'IOD', 'SOICS'],
    duration: '12 hrs',
    format: 'Interactive Workshop (Demo)',
    isIllustrative: true,
  },
  {
    id: 'int-prob-analytics',
    title: 'Applied Analytical Reasoning & Root-Cause Lab',
    dimensionId: 'problemSolving',
    applicableSchools: ['SOC', 'SOBM', 'IOD', 'SOICS'],
    duration: '15 hrs',
    format: 'Case Workshop (Demo)',
    isIllustrative: true,
  },
  {
    id: 'int-lead-team',
    title: 'PBL Team Leadership & Stakeholder Facilitation',
    dimensionId: 'leadership',
    applicableSchools: ['SOC', 'SOBM', 'IOD', 'SOICS'],
    duration: '10 hrs',
    format: 'Peer Leadership Lab (Demo)',
    isIllustrative: true,
  },
  {
    id: 'int-dom-depth',
    title: 'School Domain Standards & Applied Case Seminar',
    dimensionId: 'domainKnowledge',
    applicableSchools: ['SOC', 'SOBM', 'IOD', 'SOICS'],
    duration: '14 hrs',
    format: 'Faculty Mentor Seminar (Demo)',
    isIllustrative: true,
  },
  {
    id: 'int-glob-ready',
    title: 'Global Workplace Standards, Ethics & Cross-Cultural Fluency',
    dimensionId: 'globalReadiness',
    applicableSchools: ['SOC', 'SOBM', 'IOD', 'SOICS'],
    duration: '12 hrs',
    format: 'Global Readiness Module (Demo)',
    isIllustrative: true,
  },
  {
    id: 'int-sports-discipline',
    title: 'Structured Athletics Conditioning & Team Sportsmanship Clinic',
    dimensionId: 'sports',
    applicableSchools: ['SOC', 'SOBM', 'IOD', 'SOICS'],
    duration: '12 hrs',
    format: 'Campus Sports & Wellness Lab (Demo)',
    isIllustrative: true,
  },
];

export const COLLEGE_FACULTY_SESSIONS = [
  {
    id: 'faculty-session-leadership',
    title: 'Leadership Session by Prof. Dr. Ganesh Pathak',
    focus: 'Leadership & Student Initiative',
    format: 'College Faculty Session',
  },
  {
    id: 'faculty-session-pbl',
    title: 'PBL Awareness Session by Prof. Suresh Kapare',
    focus: 'Project-Based Learning (PBL) Orientation',
    format: 'College Faculty Session',
  },
  {
    id: 'faculty-session-consultation',
    title: 'Consultation Session by Prof. Dr. Mansi Bhonsle',
    focus: 'Personalized Academic & Career Consultation',
    format: 'College Faculty Session',
  },
];

export const INITIAL_DIAGNOSTIC_PROMPTS = [
  {
    id: 'diag-tech',
    dimensionId: 'technical',
    prompt: 'Comfort using digital tools, programming, or domain software in structured tasks',
    options: [
      { label: 'Just starting out (Needs guided fundamentals)', score: 48 },
      { label: 'Can follow tutorials and build basic outputs', score: 62 },
      { label: 'Confident building independent technical deliverables', score: 76 },
      { label: 'Advanced architecture, automation, or mentoring peers technically', score: 88 },
    ],
  },
  {
    id: 'diag-comm',
    dimensionId: 'communication',
    prompt: 'Ability to explain ideas clearly in presentations and structured reports',
    options: [
      { label: 'Hesitant during formal reviews or writing', score: 48 },
      { label: 'Clear in small groups; improving formal delivery', score: 62 },
      { label: 'Structured and persuasive across audiences', score: 75 },
      { label: 'Executive-grade technical/stakeholder articulation & defense', score: 87 },
    ],
  },
  {
    id: 'diag-prob',
    dimensionId: 'problemSolving',
    prompt: 'Approach to breaking down unfamiliar or multi-step analytical problems',
    options: [
      { label: 'Need step-by-step hints to start', score: 50 },
      { label: 'Can decompose problems with structured templates', score: 64 },
      { label: 'Systematically test hypotheses and edge cases', score: 78 },
      { label: 'Solve ambiguous real-world trade-offs with quantitative rigor', score: 88 },
    ],
  },
  {
    id: 'diag-lead',
    dimensionId: 'leadership',
    prompt: 'Experience taking ownership in group projects and peer collaboration',
    options: [
      { label: 'Prefer contributing individually without coordination duties', score: 46 },
      { label: 'Share tasks actively and support teammates', score: 60 },
      { label: 'Coordinate timelines, resolve blockers, and guide peers', score: 74 },
      { label: 'Lead cross-functional initiatives, clubs, or team mentorship', score: 86 },
    ],
  },
  {
    id: 'diag-dom',
    dimensionId: 'domainKnowledge',
    prompt: 'Familiarity with core concepts in your chosen School discipline',
    options: [
      { label: 'Exploring foundational domain concepts', score: 52 },
      { label: 'Understand core theory and basic applications', score: 64 },
      { label: 'Apply domain standards confidently in projects', score: 76 },
      { label: 'Deep applied mastery & capstone/industry-aligned execution', score: 88 },
    ],
  },
  {
    id: 'diag-glob',
    dimensionId: 'globalReadiness',
    prompt: 'Awareness of industry ethics, sustainability, and global collaboration norms',
    options: [
      { label: 'Limited exposure to global industry practices', score: 45 },
      { label: 'Aware of common professional standards', score: 58 },
      { label: 'Actively incorporate global standards and ethics', score: 72 },
      { label: 'Demonstrated cross-cultural, ESG, or global standards fluency', score: 85 },
    ],
  },
  {
    id: 'diag-sports',
    dimensionId: 'sports',
    prompt: 'Consistency, teamwork, sportsmanship, and documented participation in sports or fitness',
    options: [
      { label: 'Occasional recreation; building regular consistency', score: 48 },
      { label: 'Regular weekly squad practice with peer teamwork', score: 62 },
      { label: 'Competitive representation, team captaincy, or sustained athletic discipline', score: 75 },
      { label: 'Inter-university representation, captaincy, or tournament awards', score: 86 },
    ],
  },
];

export const DEFAULT_ASSESSMENT_CYCLES = [
  {
    id: 'cycle-2026-odd',
    label: 'AY 2026–27 Odd Semester (Sem I, III, V, VII)',
    status: 'Active (Demo)',
    window: 'Aug 2026 – Dec 2026',
    isIllustrative: true,
  },
  {
    id: 'cycle-2026-even',
    label: 'AY 2026–27 Even Semester (Sem II, IV, VI, VIII)',
    status: 'Scheduled (Demo)',
    window: 'Jan 2027 – May 2027',
    isIllustrative: true,
  },
];

export const FACULTY_COORDINATORS_DEMO = [
  {
    id: 'fac-soc',
    name: 'Faculty Coordinator — Computing (Demo)',
    schoolId: 'SOC',
    role: 'School Competency Coordinator',
    accessScope: 'Technical & Alternative Pathway Reviews',
    isIllustrative: true,
  },
  {
    id: 'fac-sobm',
    name: 'Faculty Coordinator — Business & Management (Demo)',
    schoolId: 'SOBM',
    role: 'School Competency Coordinator',
    accessScope: 'Leadership & Case Strategy Reviews',
    isIllustrative: true,
  },
  {
    id: 'fac-iod',
    name: 'Faculty Mentor — Institute of Design (Demo)',
    schoolId: 'IOD',
    role: 'Studio Competency Mentor',
    accessScope: 'Portfolio & Studio Rubrics',
    isIllustrative: true,
  },
  {
    id: 'fac-soics',
    name: 'Faculty Mentor — Indian Civil Services (Demo)',
    schoolId: 'SOICS',
    role: 'School Competency Coordinator',
    accessScope: 'Policy Analysis, Debate & Readiness Reviews',
    isIllustrative: true,
  },
];

export const TNP_TRAINING_PROGRAMS = [
  {
    id: 'tnp-prog-1',
    title: 'Software Engineering, Systems & Technical Mock Interviews (Demo)',
    description:
      'Structured technical problem solving, architecture trade-offs, and articulation drills.',
    targetDimensions: ['technical', 'problemSolving', 'communication'],
    targetSchools: ['SOC'],
    eligibility: 'Sem V–VIII · Computing tracks (Illustrative)',
    duration: '16 hrs (4 weeks)',
    recommendedLevel: 'Developing & Above (Demo)',
    schedule: 'Weekly · Sem V–VIII Cohort',
    isIllustrative: true,
  },
  {
    id: 'tnp-prog-2',
    title: 'Product Coordination, Business Analysis & Management Sprint (Demo)',
    description:
      'Requirements gathering, stakeholder alignment, and cross-functional case simulations.',
    targetDimensions: ['communication', 'leadership', 'problemSolving'],
    targetSchools: ['SOC', 'SOBM'],
    eligibility: 'Sem III–VIII · Computing & Management cohorts (Illustrative)',
    duration: '18 hrs (5 weeks)',
    recommendedLevel: 'Developing & Above (Demo)',
    schedule: 'Bi-weekly · Sem III–VIII Cohort',
    isIllustrative: true,
  },
  {
    id: 'tnp-prog-3',
    title: 'Quantitative BI Modeling & Enterprise Strategy Lab (Demo)',
    description:
      'Spreadsheet modeling, KPI dashboards, and boardroom storytelling for management pathways.',
    targetDimensions: ['technical', 'domainKnowledge'],
    targetSchools: ['SOBM'],
    eligibility: 'Sem III–VII · Business & Management cohorts (Illustrative)',
    duration: '20 hrs (5 weeks)',
    recommendedLevel: 'Foundation to Developing (Demo)',
    schedule: 'Sem III–VII Cohort',
    isIllustrative: true,
  },
  {
    id: 'tnp-prog-4',
    title: 'Design Portfolio Defense & Product Storytelling Lab (Demo)',
    description:
      'Case-study curation, design rationale storytelling, and cross-functional engineering handoff.',
    targetDimensions: ['communication', 'domainKnowledge', 'technical'],
    targetSchools: ['IOD'],
    eligibility: 'Sem V–VIII · Institute of Design cohorts (Illustrative)',
    duration: '14 hrs (4 weeks)',
    recommendedLevel: 'Developing & Above (Demo)',
    schedule: 'Monthly · Sem V–VIII Cohort',
    isIllustrative: true,
  },
  {
    id: 'tnp-prog-5',
    title: 'Public Policy Research, Debate & Administrative Ethics Series (Demo)',
    description:
      'Policy brief synthesis, parliamentary debate articulation, and quantitative civic data drills.',
    targetDimensions: ['communication', 'domainKnowledge', 'leadership'],
    targetSchools: ['SOICS', 'SOC'],
    eligibility: 'Sem III–VIII · Civil Services & Policy exploration tracks (Illustrative)',
    duration: '16 hrs (4 weeks)',
    recommendedLevel: 'Developing to Proficient (Demo)',
    schedule: 'Bi-weekly · SOICS & Interdisciplinary',
    isIllustrative: true,
  },
  {
    id: 'tnp-prog-6',
    title: 'Team Resilience, Sportsmanship & Global Workplace Fluency (Demo)',
    description:
      'Cross-cultural workplace ethics paired with structured sports-team leadership and personal discipline.',
    targetDimensions: ['sports', 'globalReadiness', 'leadership'],
    targetSchools: ['SOC', 'SOBM', 'IOD', 'SOICS'],
    eligibility: 'Sem II–VIII · Open across all four Schools (Illustrative)',
    duration: '12 hrs (3 weeks)',
    recommendedLevel: 'Foundation to Proficient (Demo)',
    schedule: 'Rolling · All Four Schools',
    isIllustrative: true,
  },
];

export const TNP_OPPORTUNITIES = [
  {
    id: 'opp-1',
    title: 'Cloud & Backend Software Engineering Internship (Illustrative)',
    organizationName: 'Illustrative Cloud Systems Org (Fictional Demo)',
    category: 'Internship (Demo)',
    eligibleSchools: ['SOC'],
    minReadinessScore: 70,
    requiredDimensions: { technical: 76, problemSolving: 74, communication: 68 },
    eligibilityCriteria: 'Sem V–VIII · Applied systems & DSA lab evidence (Illustrative)',
    description:
      '8-week guided engineering internship focused on distributed APIs, observability, and team code reviews.',
    isIllustrative: true,
  },
  {
    id: 'opp-2',
    title: 'Associate Product Coordinator & Business Analyst Track (Illustrative)',
    organizationName: 'Illustrative Enterprise Solutions Group (Fictional Demo)',
    category: 'Career Pathway (Demo)',
    eligibleSchools: ['SOC', 'SOBM'],
    minReadinessScore: 68,
    requiredDimensions: { communication: 74, leadership: 72, problemSolving: 70 },
    eligibilityCriteria: 'Sem V–VIII · Stakeholder articulation & coordination evidence (Illustrative)',
    description:
      'Cross-functional pathway bridging engineering teams, sprint prioritization, and user analytics.',
    isIllustrative: true,
  },
  {
    id: 'opp-3',
    title: 'Brand Strategy & Commercial Operations Internship (Illustrative)',
    organizationName: 'Illustrative Consumer Brands Unit (Fictional Demo)',
    category: 'Internship (Demo)',
    eligibleSchools: ['SOBM'],
    minReadinessScore: 70,
    requiredDimensions: { domainKnowledge: 74, communication: 74, leadership: 72 },
    eligibilityCriteria: 'Sem V–VIII · Marketing/business analytics exposure (Illustrative)',
    description:
      'Applied internship in market diagnostics, campaign measurement, and structured client presentations.',
    isIllustrative: true,
  },
  {
    id: 'opp-4',
    title: 'UI/UX & Product Design Associate Pathway (Illustrative)',
    organizationName: 'Illustrative Digital Product Studio (Fictional Demo)',
    category: 'Career Pathway (Demo)',
    eligibleSchools: ['IOD', 'SOC'],
    minReadinessScore: 72,
    requiredDimensions: { domainKnowledge: 76, problemSolving: 74, communication: 72 },
    eligibilityCriteria: 'Sem VI–VIII · Portfolio case review completed (Illustrative)',
    description:
      'Product design track emphasizing user research synthesis, design systems, and developer handoff.',
    isIllustrative: true,
  },
  {
    id: 'opp-5',
    title: 'Public Policy Research & Governance Desk Fellowship (Illustrative)',
    organizationName: 'Illustrative Civic Policy Lab (Fictional Demo)',
    category: 'Fellowship Pathway (Demo)',
    eligibleSchools: ['SOICS', 'SOBM', 'SOC'],
    minReadinessScore: 68,
    requiredDimensions: { domainKnowledge: 74, communication: 74, leadership: 70 },
    eligibilityCriteria: 'Sem V–VIII · Policy synthesis & civic analysis writing (Illustrative)',
    description:
      'Exploratory civic-policy fellowship evaluating public service workflows (does not guarantee UPSC/MPSC or government selection).',
    isIllustrative: true,
  },
];
