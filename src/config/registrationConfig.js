/**
 * Nine-School Configuration for New Student Registration & Freshers Profile
 * Kept strictly separate from the 4-School Analytics/Case-Study list in `schoolsConfig.js`.
 */
export const REGISTRATION_SCHOOLS = [
  { id: 'SOC', code: 'SOC', name: 'School of Computing' },
  { id: 'SOAI', code: 'SOAI', name: 'School of AI' },
  { id: 'IOD', code: 'IOD', name: 'Institute of Design' },
  { id: 'SOICS', code: 'SOICS', name: 'School of Indian Civil Services' },
  { id: 'SOES_ENTC', code: 'SOES-ENTC', name: 'School of Engineering Sciences (ENTC)' },
  { id: 'SOAP_CIVIL', code: 'SOAP-CIVIL', name: 'School of Architecture and Planning (Civil)' },
  { id: 'SOVS', code: 'SOVS', name: 'School of Vedic Sciences' },
  { id: 'SOFT', code: 'SOFT', name: 'School of Food Technology' },
  { id: 'SOBSR', code: 'SOBSR', name: 'School of Bioengineering Sciences and Research' },
];

export const REGISTRATION_SCHOOL_BY_ID = Object.fromEntries(
  REGISTRATION_SCHOOLS.map((school) => [school.id, school])
);

export const SCHOOL_PROGRAMS_MAP = {
  SOC: {
    departments: ['Computer Science & Engineering', 'Information Technology', 'Cloud & Systems'],
    courses: [
      'B.Tech — Computer Science & Engineering',
      'B.Tech — Information Technology',
      'M.Tech — Computer Science & Engineering',
    ],
  },
  SOAI: {
    departments: ['Artificial Intelligence & Machine Learning', 'Data Science & Robotics'],
    courses: [
      'B.Tech — Artificial Intelligence & Data Science',
      'B.Tech — AI & Machine Learning',
      'M.Tech — Artificial Intelligence',
    ],
  },
  IOD: {
    departments: ['User Experience Design', 'Product & Industrial Design', 'Graphic & Communication Design'],
    courses: [
      'B.Des — User Experience Design',
      'B.Des — Product Design',
      'B.Des — Graphic Design',
      'M.Des — Design Strategy',
    ],
  },
  SOICS: {
    departments: ['Public Administration & Governance', 'Constitutional & Policy Studies'],
    courses: [
      'B.A. (Hons) — Public Administration & Civil Services',
      'M.A. — Public Policy & Governance',
    ],
  },
  SOES_ENTC: {
    departments: ['Electronics & Telecommunication (ENTC)', 'Embedded Systems & VLSI'],
    courses: [
      'B.Tech — Electronics & Telecommunication Engineering',
      'M.Tech — VLSI & Embedded Systems',
    ],
  },
  SOAP_CIVIL: {
    departments: ['Civil Engineering', 'Architecture & Urban Planning'],
    courses: [
      'B.Tech — Civil Engineering',
      'B.Arch — Architecture',
      'M.Plan — Urban & Regional Planning',
    ],
  },
  SOVS: {
    departments: ['Vedic Psychology & Indic Studies', 'Sanskrit & Knowledge Traditions'],
    courses: [
      'B.Sc — Vedic Sciences & Psychology',
      'M.Sc — Indic Knowledge Systems',
    ],
  },
  SOFT: {
    departments: ['Food Process Engineering', 'Food Safety & Nutrition'],
    courses: [
      'B.Tech — Food Technology',
      'M.Tech — Food Process Engineering',
    ],
  },
  SOBSR: {
    departments: ['Bioengineering & Biotechnology', 'Bioinformatics & Biomedical Engineering'],
    courses: [
      'B.Tech — Bioengineering',
      'Integrated M.Tech — Bioengineering Sciences',
      'M.Sc — Biotechnology & Research',
    ],
  },
};

export const ADMISSION_CATEGORIES = [
  'General / Open',
  'OBC / SEBC',
  'SC / ST',
  'EWS',
  'NT / VJNT / SBC',
  'Other / Prefer Not to Disclose',
];

export const ADMISSION_MODES = [
  'CET / State Counseling',
  'JEE Main Merit',
  'University Entrance / PERA',
  'Institute Level Admission',
  'Direct / Lateral Entry',
];

export const DOCUMENT_CATEGORIES = [
  { id: 'marksheet-10', label: '10th Marksheet' },
  { id: 'marksheet-12', label: '12th / Diploma Marksheet' },
  { id: 'entrance-scorecard', label: 'JEE / CET Scorecard' },
  { id: 'caste-certificate', label: 'Caste Certificate' },
  { id: 'domicile-certificate', label: 'Domicile Certificate' },
  { id: 'leaving-certificate', label: 'Leaving / Transfer Certificate' },
  { id: 'other-document', label: 'Other Relevant Document' },
];

export function generateUniqueRegistrationIds() {
  const rawUuid =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  const shortCode = rawUuid.replace(/-/g, '').slice(0, 6).toUpperCase();
  return {
    id: `reg-${rawUuid}`,
    registrationCode: `REG-2026-${shortCode}`,
  };
}
