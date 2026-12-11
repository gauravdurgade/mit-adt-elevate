/**
 * Centralized Illustrative Platform Data
 * Strictly demo/illustrative records with generic fictional role labels (no real faculty names).
 */

export const PATHWAY_CATALOG = [
  {
    id: 'int-tech-cloud',
    title: 'Cloud & Containerization Essentials',
    dimensionId: 'technical',
    applicableSchools: ['SOC', 'SOES'],
    duration: '18 hrs',
    format: 'Hands-on Lab (Demo)',
    isIllustrative: true,
  },
  {
    id: 'int-tech-bim',
    title: 'BIM & CAD Structural Modeling Sprint',
    dimensionId: 'technical',
    applicableSchools: ['SOCE', 'SOES'],
    duration: '24 hrs',
    format: 'Studio Bootcamp (Demo)',
    isIllustrative: true,
  },
  {
    id: 'int-tech-bio',
    title: 'Python & Bioinformatics Pipeline Lab',
    dimensionId: 'technical',
    applicableSchools: ['SOBT', 'SOES'],
    duration: '20 hrs',
    format: 'Computational Lab (Demo)',
    isIllustrative: true,
  },
  {
    id: 'int-tech-proto',
    title: 'Design Tokens & Interactive Prototyping',
    dimensionId: 'technical',
    applicableSchools: ['SOD', 'SOC'],
    duration: '16 hrs',
    format: 'Design Lab (Demo)',
    isIllustrative: true,
  },
  {
    id: 'int-comm-tech',
    title: 'Structured Technical Communication & Demo Clinic',
    dimensionId: 'communication',
    applicableSchools: ['SOC', 'SOES', 'SOD', 'SOBM', 'SOCE', 'SOBT'],
    duration: '12 hrs',
    format: 'Interactive Workshop (Demo)',
    isIllustrative: true,
  },
  {
    id: 'int-prob-analytics',
    title: 'Applied Analytical Reasoning & Root-Cause Lab',
    dimensionId: 'problemSolving',
    applicableSchools: ['SOC', 'SOES', 'SOD', 'SOBM', 'SOCE', 'SOBT'],
    duration: '15 hrs',
    format: 'Case Workshop (Demo)',
    isIllustrative: true,
  },
  {
    id: 'int-lead-team',
    title: 'PBL Team Leadership & Agile Facilitation',
    dimensionId: 'leadership',
    applicableSchools: ['SOC', 'SOES', 'SOD', 'SOBM', 'SOCE', 'SOBT'],
    duration: '10 hrs',
    format: 'Peer Leadership Lab (Demo)',
    isIllustrative: true,
  },
  {
    id: 'int-dom-depth',
    title: 'School Domain Standards & Applied Case Seminar',
    dimensionId: 'domainKnowledge',
    applicableSchools: ['SOC', 'SOES', 'SOD', 'SOBM', 'SOCE', 'SOBT'],
    duration: '14 hrs',
    format: 'Faculty Mentor Seminar (Demo)',
    isIllustrative: true,
  },
  {
    id: 'int-glob-ready',
    title: 'Global Workplace Standards, Ethics & Cross-Cultural Fluency',
    dimensionId: 'globalReadiness',
    applicableSchools: ['SOC', 'SOES', 'SOD', 'SOBM', 'SOCE', 'SOBT'],
    duration: '12 hrs',
    format: 'Global Readiness Module (Demo)',
    isIllustrative: true,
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
    accessScope: 'Assessments, Pathway Reviews',
    isIllustrative: true,
  },
  {
    id: 'fac-soes',
    name: 'Faculty Coordinator — Engineering Sciences (Demo)',
    schoolId: 'SOES',
    role: 'School Competency Coordinator',
    accessScope: 'Baseline Diagnostics, Sem I–II Reviews',
    isIllustrative: true,
  },
  {
    id: 'fac-sod',
    name: 'Faculty Mentor — Design (Demo)',
    schoolId: 'SOD',
    role: 'Studio Competency Mentor',
    accessScope: 'Portfolio & Studio Rubrics',
    isIllustrative: true,
  },
  {
    id: 'fac-sobm',
    name: 'Faculty Coordinator — Business & Management (Demo)',
    schoolId: 'SOBM',
    role: 'School Competency Coordinator',
    accessScope: 'Communication & Leadership Reviews',
    isIllustrative: true,
  },
  {
    id: 'fac-soce',
    name: 'Faculty Mentor — Civil Engineering (Demo)',
    schoolId: 'SOCE',
    role: 'School Competency Coordinator',
    accessScope: 'Field & Capstone Evaluations',
    isIllustrative: true,
  },
  {
    id: 'fac-sobt',
    name: 'Faculty Mentor — Biotechnology (Demo)',
    schoolId: 'SOBT',
    role: 'School Competency Coordinator',
    accessScope: 'Lab & Research Competency Reviews',
    isIllustrative: true,
  },
];

export const TNP_TRAINING_PROGRAMS = [
  {
    id: 'tnp-prog-1',
    title: 'Industry Readiness & Mock Interview Series (Demo)',
    description:
      'Structured technical and behavioral mock interviews paired with structured articulation feedback.',
    targetDimensions: ['communication', 'problemSolving'],
    targetSchools: ['SOC', 'SOES', 'SOBM'],
    eligibility: 'Sem V–VIII · All proficiency levels (Illustrative)',
    duration: '16 hrs (4 weeks)',
    recommendedLevel: 'Developing & Above (Demo)',
    schedule: 'Weekly · Sem V–VIII Cohort',
    isIllustrative: true,
  },
  {
    id: 'tnp-prog-2',
    title: 'Core Engineering BIM, CAD & QA/QC Workshop (Demo)',
    description:
      'Applied structural modeling, engineering drawing review, and site quality verification labs.',
    targetDimensions: ['technical', 'domainKnowledge'],
    targetSchools: ['SOCE', 'SOES'],
    eligibility: 'Sem III–VII · Civil & Engineering tracks (Illustrative)',
    duration: '24 hrs (6 weeks)',
    recommendedLevel: 'Foundation to Developing (Demo)',
    schedule: 'Bi-weekly · Sem III–VII Cohort',
    isIllustrative: true,
  },
  {
    id: 'tnp-prog-3',
    title: 'Bioinformatics & Regulatory Affairs Readiness Track (Demo)',
    description:
      'Computational sequence workflows, biostatistics, and international GLP/GMP compliance standards.',
    targetDimensions: ['technical', 'globalReadiness'],
    targetSchools: ['SOBT'],
    eligibility: 'Sem IV–VIII · Biotechnology cohorts (Illustrative)',
    duration: '20 hrs (5 weeks)',
    recommendedLevel: 'Developing & Above (Demo)',
    schedule: 'Sem IV–VIII Cohort',
    isIllustrative: true,
  },
  {
    id: 'tnp-prog-4',
    title: 'Design Portfolio Defense & Product Storytelling Lab (Demo)',
    description:
      'Case-study curation, design rationale storytelling, and cross-functional engineering handoff.',
    targetDimensions: ['communication', 'leadership'],
    targetSchools: ['SOD'],
    eligibility: 'Sem V–VIII · Design cohorts (Illustrative)',
    duration: '14 hrs (4 weeks)',
    recommendedLevel: 'Developing & Above (Demo)',
    schedule: 'Monthly · Sem V–VIII Cohort',
    isIllustrative: true,
  },
  {
    id: 'tnp-prog-5',
    title: 'Global Workplace Fluency & Team Leadership Sprint (Demo)',
    description:
      'Cross-cultural team dynamics, agile coordination, and ethical workplace decision-making.',
    targetDimensions: ['leadership', 'globalReadiness'],
    targetSchools: ['SOC', 'SOES', 'SOD', 'SOBM', 'SOCE', 'SOBT'],
    eligibility: 'Sem II–VIII · Open across all six Schools (Illustrative)',
    duration: '12 hrs (3 weeks)',
    recommendedLevel: 'Foundation to Proficient (Demo)',
    schedule: 'Rolling · All Schools',
    isIllustrative: true,
  },
  {
    id: 'tnp-prog-6',
    title: 'Applied Analytical Problem-Solving Clinic (Demo)',
    description:
      'Root-cause decomposition, quantitative case drills, and structured debugging practices.',
    targetDimensions: ['problemSolving', 'domainKnowledge'],
    targetSchools: ['SOC', 'SOES', 'SOBM', 'SOCE', 'SOBT'],
    eligibility: 'Sem III–VII · Pre-internship cohort (Illustrative)',
    duration: '15 hrs (4 weeks)',
    recommendedLevel: 'Developing (Demo)',
    schedule: 'Bi-weekly · Pre-Placement',
    isIllustrative: true,
  },
];

export const TNP_OPPORTUNITIES = [
  {
    id: 'opp-1',
    title: 'Cloud & Platform Engineering Internship (Illustrative)',
    organizationName: 'Illustrative Cloud Systems Org (Fictional Demo)',
    category: 'Internship (Demo)',
    eligibleSchools: ['SOC', 'SOES'],
    minReadinessScore: 70,
    requiredDimensions: { technical: 74, problemSolving: 72, communication: 66 },
    eligibilityCriteria: 'Sem V–VIII · No active technical priority gap (Illustrative)',
    description:
      '8-week guided engineering internship focused on cloud APIs, observability, and team code reviews.',
    isIllustrative: true,
  },
  {
    id: 'opp-2',
    title: 'Structural BIM & Sustainable Infra Trainee Pathway (Illustrative)',
    organizationName: 'Illustrative Infrastructure Engineering Group (Fictional Demo)',
    category: 'Career Pathway (Demo)',
    eligibleSchools: ['SOCE', 'SOES'],
    minReadinessScore: 72,
    requiredDimensions: { technical: 75, domainKnowledge: 76, communication: 70 },
    eligibilityCriteria: 'Sem VI–VIII · BIM/CAD fundamentals completed (Illustrative)',
    description:
      'Core civil engineering trainee pathway covering structural modeling, QA/QC audits, and site coordination.',
    isIllustrative: true,
  },
  {
    id: 'opp-3',
    title: 'Biopharma Analytical & Bioinformatics Internship (Illustrative)',
    organizationName: 'Illustrative Life Sciences Research Lab (Fictional Demo)',
    category: 'Internship (Demo)',
    eligibleSchools: ['SOBT'],
    minReadinessScore: 72,
    requiredDimensions: { domainKnowledge: 76, technical: 72, problemSolving: 74 },
    eligibilityCriteria: 'Sem V–VIII · GLP/Bioinformatics lab exposure (Illustrative)',
    description:
      'Applied R&D internship combining assay validation and reproducible biological data pipelines.',
    isIllustrative: true,
  },
  {
    id: 'opp-4',
    title: 'Product & UX Design Associate Pathway (Illustrative)',
    organizationName: 'Illustrative Digital Product Studio (Fictional Demo)',
    category: 'Career Pathway (Demo)',
    eligibleSchools: ['SOD', 'SOC'],
    minReadinessScore: 74,
    requiredDimensions: { domainKnowledge: 78, communication: 76, technical: 72 },
    eligibilityCriteria: 'Sem VI–VIII · Portfolio case review completed (Illustrative)',
    description:
      'Product design track emphasizing user research synthesis, design systems, and developer handoff.',
    isIllustrative: true,
  },
  {
    id: 'opp-5',
    title: 'Cross-Functional Business & Operations Analyst Internship (Illustrative)',
    organizationName: 'Illustrative Enterprise Operations Unit (Fictional Demo)',
    category: 'Internship (Demo)',
    eligibleSchools: ['SOBM', 'SOES', 'SOC', 'SOD'],
    minReadinessScore: 68,
    requiredDimensions: { communication: 70, leadership: 68, problemSolving: 70 },
    eligibilityCriteria: 'Sem IV–VIII · Open to eligible interdisciplinary cohorts (Illustrative)',
    description:
      'Analytical operations internship focused on stakeholder reporting, process mapping, and team coordination.',
    isIllustrative: true,
  },
];
