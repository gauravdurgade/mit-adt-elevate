export const ROLE_IDS = {
  STUDENT: 'student',
  ADMIN: 'admin',
  TNP: 'tnp',
};

export const ROLE_META = {
  student: {
    id: 'student',
    label: 'Student',
    shortLabel: 'Student',
    portalTitle: 'Student Competency Portal',
    defaultRoute: '/student/dashboard',
    demoUserLabel: 'Demo Student View',
    demoSubLabel: 'Illustrative Profile',
    accentColor: 'text-mit-violet-600',
    badgeClass: 'bg-mit-violet-50 text-mit-purple-800 border-mit-violet-100',
    buttonClass: 'bg-mit-violet-600 hover:bg-mit-purple-800 text-white',
    description:
      'Explore competency assessment results, skill-gap analysis, personalized development pathways, semester progress, and professional profile.',
    plannedPhase: 'Phase 4',
  },
  admin: {
    id: 'admin',
    label: 'Administrator',
    shortLabel: 'Admin',
    portalTitle: 'University Governance Portal',
    defaultRoute: '/admin/dashboard',
    demoUserLabel: 'Demo Admin View',
    demoSubLabel: 'Prototype Governance',
    accentColor: 'text-role-admin',
    badgeClass: 'bg-blue-50 text-blue-800 border-blue-200',
    buttonClass: 'bg-blue-700 hover:bg-blue-800 text-white',
    description:
      'Manage students and Schools, configure mentor-pending competency frameworks, assessment cycles, faculty access, and institutional analytics.',
    plannedPhase: 'Phase 6',
  },
  tnp: {
    id: 'tnp',
    label: 'Training & Placement',
    shortLabel: 'T&P',
    portalTitle: 'Training & Placement Portal',
    defaultRoute: '/tnp/dashboard',
    demoUserLabel: 'Demo T&P Cell View',
    demoSubLabel: 'Career & Readiness',
    accentColor: 'text-role-tnp',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    buttonClass: 'bg-emerald-700 hover:bg-emerald-800 text-white',
    description:
      'Analyze cross-School competency readiness, prioritize cohort skill-gap trainings, track internships, and review placement outcomes.',
    plannedPhase: 'Phase 7',
  },
};

export const ROLE_NAVIGATION = {
  student: [
    {
      label: 'Dashboard',
      path: '/student/dashboard',
      icon: 'LayoutDashboard',
      phase: 'Phase 4',
      summary: 'Personal competency overview, current semester status, skill radar, and quick journey indicators.',
    },
    {
      label: 'Assessments',
      path: '/student/assessments',
      icon: 'ClipboardCheck',
      phase: 'Phase 4',
      summary: 'Initial diagnostic assessment and semester-wise competency evaluations.',
    },
    {
      label: 'Competencies & Gaps',
      path: '/student/competencies',
      icon: 'Target',
      phase: 'Phase 4',
      summary: 'Configurable competency levels, target benchmarks, strengths, and identified skill gaps.',
    },
    {
      label: 'Learning Pathway',
      path: '/student/pathway',
      icon: 'Route',
      phase: 'Phase 4',
      summary: 'Personalized development plan, recommended trainings, courses, and co-curricular activities.',
    },
    {
      label: 'Projects & Journey',
      path: '/student/journey',
      icon: 'FolderKanban',
      phase: 'Phase 4',
      summary: 'Semester-wise progression timeline, projects, internships, certifications, and achievements.',
    },
    {
      label: 'Professional Profile',
      path: '/student/profile',
      icon: 'UserCheck',
      phase: 'Phase 4',
      summary: 'Consolidated academic summary and shareable digital competency profile.',
    },
  ],
  admin: [
    {
      label: 'University Overview',
      path: '/admin/dashboard',
      icon: 'LayoutDashboard',
      phase: 'Phase 6',
      summary: 'Institutional KPIs, competency trends across semesters, School distribution, and recent activity.',
    },
    {
      label: 'Student Management',
      path: '/admin/students',
      icon: 'Users',
      phase: 'Phase 6',
      summary: 'Searchable student directory across all six MIT-ADT Schools with cohort and semester filters.',
    },
    {
      label: 'Schools & Cycles',
      path: '/admin/schools',
      icon: 'Building2',
      phase: 'Phase 6',
      summary: 'Manage the six university Schools and configure semester assessment cycles.',
    },
    {
      label: 'Competency Framework',
      path: '/admin/framework',
      icon: 'SlidersHorizontal',
      phase: 'Phase 6',
      summary: 'Configurable competency dimensions, level labels, rubrics, and thresholds pending mentor approval.',
    },
    {
      label: 'Faculty & Settings',
      path: '/admin/faculty',
      icon: 'ShieldCheck',
      phase: 'Phase 6',
      summary: 'Faculty/coordinator access overview, institutional reports, and demo-data reset controls.',
    },
  ],
  tnp: [
    {
      label: 'Readiness Overview',
      path: '/tnp/dashboard',
      icon: 'LayoutDashboard',
      phase: 'Phase 7',
      summary: 'Cross-School placement readiness metrics, pipeline status, and cohort highlights.',
    },
    {
      label: 'Competency & Skill Gaps',
      path: '/tnp/analytics',
      icon: 'BarChart3',
      phase: 'Phase 7',
      summary: 'School-wise competency comparison matrix and cohort skill-gap identification.',
    },
    {
      label: 'Training Programs',
      path: '/tnp/training',
      icon: 'GraduationCap',
      phase: 'Phase 7',
      summary: 'Industry readiness programs, workshops, mock interviews, and training requirements.',
    },
    {
      label: 'Opportunities & Outcomes',
      path: '/tnp/opportunities',
      icon: 'Briefcase',
      phase: 'Phase 7',
      summary: 'Internship and placement opportunities matched to competency thresholds, plus outcome reports.',
    },
  ],
};

export const CASE_STUDY_COHORTS_PREVIEW = [
  {
    id: 'aarav-sharma',
    studentName: 'Aarav Sharma',
    school: 'School of Computing',
    span: 'Year 1 – Year 4 (Semesters I–VIII)',
    focus: 'Software & Cloud Competency Growth',
  },
  {
    id: 'rohan-patil',
    studentName: 'Rohan Patil',
    school: 'School of Civil Engineering',
    span: 'Year 1 – Year 4 (Semesters I–VIII)',
    focus: 'Core Infrastructure & BIM Progression',
  },
  {
    id: 'ananya-deshmukh',
    studentName: 'Ananya Deshmukh',
    school: 'School of Biotechnology',
    span: 'Year 1 – Year 4 (Semesters I–VIII)',
    focus: 'Biostatistics, Lab & R&D Readiness',
  },
  {
    id: 'meera-kulkarni',
    studentName: 'Meera Kulkarni',
    school: 'School of Design',
    span: 'Year 1 – Year 4 (Semesters I–VIII)',
    focus: 'UX Craft, Prototyping & Leadership',
  },
];
