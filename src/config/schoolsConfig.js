/**
 * Four-School Configuration for Readiness Analytics, Institutional Comparisons & Longitudinal Case Studies
 * Kept strictly separate from the 9-School New Student Registration list in `registrationConfig.js`.
 */
export const ANALYTICS_SCHOOLS = [
  {
    id: 'SOC',
    code: 'SOC',
    name: 'School of Computing',
    shortName: 'Computing',
    hasCaseStudy: true,
    caseStudyStudentId: 'kabir-desai',
    caseStudyStudentIds: ['kabir-desai', 'ishaan-verma'],
    samplePrograms: ['B.Tech — Computer Science & Engineering (Illustrative)'],
    isIllustrative: true,
  },
  {
    id: 'SOBM',
    code: 'SOBM',
    name: 'School of Business and Management',
    shortName: 'Business & Management',
    hasCaseStudy: true,
    caseStudyStudentId: 'nidhi-patwardhan',
    caseStudyStudentIds: ['nidhi-patwardhan'],
    samplePrograms: ['BBA / MBA — Business & Management (Illustrative)'],
    isIllustrative: true,
  },
  {
    id: 'IOD',
    code: 'IOD',
    name: 'Institute of Design',
    shortName: 'Institute of Design',
    hasCaseStudy: true,
    caseStudyStudentId: 'tara-nair',
    caseStudyStudentIds: ['tara-nair'],
    samplePrograms: ['B.Des — User Experience & Product Design (Illustrative)'],
    isIllustrative: true,
  },
  {
    id: 'SOICS',
    code: 'SOICS',
    name: 'School of Indian Civil Services',
    shortName: 'Indian Civil Services',
    hasCaseStudy: true,
    caseStudyStudentId: 'pranav-deshpande',
    caseStudyStudentIds: ['pranav-deshpande'],
    samplePrograms: ['B.A. (Hons) — Public Administration & Civil Services (Illustrative)'],
    isIllustrative: true,
  },
];

// Backward-compatible alias consumed by Analytics, Admin, and T&P views
export const CONFIRMED_SCHOOLS = ANALYTICS_SCHOOLS;

export const SCHOOL_BY_ID = Object.fromEntries(
  ANALYTICS_SCHOOLS.map((school) => [school.id, school])
);
