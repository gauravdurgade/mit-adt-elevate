import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { DEFAULT_COMPETENCY_CONFIG } from '../config/competencyConfig';
import {
  generateUniqueRegistrationIds,
  REGISTRATION_SCHOOL_BY_ID,
} from '../config/registrationConfig';
import { ANALYTICS_SCHOOLS, CONFIRMED_SCHOOLS } from '../config/schoolsConfig';
import { CASE_STUDY_STUDENTS } from '../data/caseStudies';
import {
  DEFAULT_ASSESSMENT_CYCLES,
  FACULTY_COORDINATORS_DEMO,
  INITIAL_DIAGNOSTIC_PROMPTS,
  PATHWAY_CATALOG,
  TNP_OPPORTUNITIES,
  TNP_TRAINING_PROGRAMS,
} from '../data/mockPlatformData';
import {
  adaptApiCompetenciesToConfig,
  adaptApiSchoolsToAnalytics,
  adaptApiStudentDetail,
} from '../utils/apiAdapters';
import {
  fetchBackendHealth,
  fetchCompetencies,
  fetchSchools,
  fetchStudentDetail,
  fetchStudents,
} from '../utils/apiClient';
import {
  analyzeSkillGaps,
  calculateWeightedScore,
  computeInstitutionalSummary,
  computeTnpSummary,
  getCompetencyLevel,
  getHistoricalSnapshot,
  hasAssessmentScores,
} from '../utils/competencyEngine';

const CONFIG_STORAGE_KEY = 'mit_adt_elevate_config_v1';
const DATA_STORAGE_KEY = 'mit_adt_elevate_data_v1';
const STUDENT_UI_STORAGE_KEY = 'mit_adt_elevate_student_ui_v1';
const TNP_STORAGE_KEY = 'mit_adt_elevate_tnp_v1';
const REGISTERED_STUDENTS_STORAGE_KEY = 'studentpulse_registered_students_v1';

const DEFAULT_TNP_ENROLLMENTS = {
  'tnp-prog-1': [{ studentId: 'kabir-desai', status: 'Completed (Demo)', enrolledSemester: 6 }],
  'tnp-prog-2': [{ studentId: 'ishaan-verma', status: 'Enrolled (Demo)', enrolledSemester: 6 }],
  'tnp-prog-3': [{ studentId: 'nidhi-patwardhan', status: 'Completed (Demo)', enrolledSemester: 6 }],
  'tnp-prog-4': [{ studentId: 'tara-nair', status: 'Enrolled (Demo)', enrolledSemester: 6 }],
  'tnp-prog-5': [{ studentId: 'pranav-deshpande', status: 'Enrolled (Demo)', enrolledSemester: 6 }],
};

const DEFAULT_STUDENT_UI = {
  activeStudentId: 'kabir-desai',
  activeSemesterNumber: 6,
  // Map of studentId -> [{ id, title, dimensionId, enrolledAtSemester, status }]
  enrolledActivities: {},
};

const EcosystemContext = createContext(null);

function readStoredJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function EcosystemProvider({ children }) {
  // Track whether the user has an explicit browser-local Admin config override
  const hasStoredConfigOverrideRef = useRef(false);
  const dbCompetencyConfigRef = useRef(null);
  const [hasCustomConfigOverride, setHasCustomConfigOverride] = useState(() => {
    const stored = readStoredJson(CONFIG_STORAGE_KEY, null);
    const validOverride =
      Boolean(stored) &&
      Array.isArray(stored?.dimensions) &&
      stored.dimensions.some((d) => d.id === 'sports') &&
      stored.dimensions.length === DEFAULT_COMPETENCY_CONFIG.dimensions.length;
    hasStoredConfigOverrideRef.current = validOverride;
    return validOverride;
  });

  // Note: LocalStorage state is browser/device-specific and does not sync across devices.
  // Fresh devices (including deployed Vercel instances) always boot cleanly from bundled defaults.
  const [competencyConfig, setCompetencyConfig] = useState(() => {
    const stored = readStoredJson(CONFIG_STORAGE_KEY, DEFAULT_COMPETENCY_CONFIG);
    const hasSportsDim =
      Array.isArray(stored?.dimensions) &&
      stored.dimensions.some((d) => d.id === 'sports') &&
      stored.dimensions.length === DEFAULT_COMPETENCY_CONFIG.dimensions.length;
    return hasSportsDim ? stored : DEFAULT_COMPETENCY_CONFIG;
  });

  // Live Neon API state for Student, Admin, T&P, and Case Studies with explicit fallback tracking
  const [apiSchools, setApiSchools] = useState(null);
  const [apiStudentDirectory, setApiStudentDirectory] = useState(null);
  const [dbStudentDetailsById, setDbStudentDetailsById] = useState({});
  const dbStudentDetailsRef = useRef({});
  const pendingDetailPromisesRef = useRef(new Map());
  const [dataSourceStatus, setDataSourceStatus] = useState({
    mode: 'loading',
    healthConnected: false,
    schoolsSource: 'mock-fallback',
    competenciesSource: 'mock-fallback',
    activeStudentSource: 'mock-fallback',
    cohortsSource: 'mock-fallback',
    hydratedCohortCount: 0,
    expectedCohortCount: CASE_STUDY_STUDENTS.length,
    failedCohortIds: [],
    isLoadingBootstrap: true,
    isLoadingActiveStudent: false,
    isHydratingCohorts: false,
    lastError: null,
    lastSyncedAt: null,
  });

  const [students, setStudents] = useState(() => {
    const stored = readStoredJson(DATA_STORAGE_KEY, CASE_STUDY_STUDENTS);
    const expectedIds = CASE_STUDY_STUDENTS.map((s) => s.id).join('|');
    const storedIds = Array.isArray(stored) ? stored.map((s) => s.id).join('|') : '';
    return storedIds === expectedIds ? stored : CASE_STUDY_STUDENTS;
  });

  // Kept strictly separate from longitudinal case-study students (`students`)
  const [registeredStudents, setRegisteredStudents] = useState(() =>
    readStoredJson(REGISTERED_STUDENTS_STORAGE_KEY, [])
  );

  // Session-only browser object URLs for live document preview (never persisted to localStorage)
  const [sessionDocumentUrls, setSessionDocumentUrls] = useState({});

  const [studentUiState, setStudentUiState] = useState(() => {
    const stored = readStoredJson(STUDENT_UI_STORAGE_KEY, DEFAULT_STUDENT_UI);
    const validIds = new Set([
      ...CASE_STUDY_STUDENTS.map((s) => s.id),
      ...(readStoredJson(REGISTERED_STUDENTS_STORAGE_KEY, []) || []).map((s) => s.id),
    ]);
    if (!stored?.activeStudentId || !validIds.has(stored.activeStudentId)) {
      return { ...DEFAULT_STUDENT_UI, enrolledActivities: stored?.enrolledActivities || {} };
    }
    return stored;
  });

  const [assessmentCycles, setAssessmentCycles] = useState(DEFAULT_ASSESSMENT_CYCLES);
  const [adminSemesterNumber, setAdminSemesterNumber] = useState(6);
  const [tnpSemesterNumber, setTnpSemesterNumber] = useState(6);
  const [tnpProgramEnrollments, setTnpProgramEnrollments] = useState(() => {
    const stored = readStoredJson(TNP_STORAGE_KEY, DEFAULT_TNP_ENROLLMENTS);
    const validIds = new Set(CASE_STUDY_STUDENTS.map((s) => s.id));
    const hasCurrentCohortEntries = Object.values(stored || {}).some(
      (list) => Array.isArray(list) && list.some((entry) => validIds.has(entry.studentId))
    );
    return hasCurrentCohortEntries ? stored : DEFAULT_TNP_ENROLLMENTS;
  });

  const getOrFetchCohortDetail = (studentId) => {
    const cached = dbStudentDetailsRef.current[studentId];
    if (cached) {
      return Promise.resolve({ status: 'cached', student: cached });
    }

    const existingPromise = pendingDetailPromisesRef.current.get(studentId);
    if (existingPromise) {
      return existingPromise;
    }

    const promise = fetchStudentDetail(studentId)
      .then((res) => {
        const adapted = adaptApiStudentDetail(res?.data);
        const isCompleteCohort =
          Boolean(adapted) &&
          Array.isArray(adapted.semesters) &&
          adapted.semesters.length === 8 &&
          adapted.semesters.every(
            (s) => s.scores && Object.keys(s.scores).length === 7
          );

        if (!isCompleteCohort) {
          throw new Error(`Incomplete semester/dimension record for "${studentId}".`);
        }

        dbStudentDetailsRef.current = {
          ...dbStudentDetailsRef.current,
          [studentId]: adapted,
        };
        setDbStudentDetailsById((prev) => ({
          ...prev,
          [studentId]: adapted,
        }));
        return { status: 'fetched', student: adapted };
      })
      .finally(() => {
        pendingDetailPromisesRef.current.delete(studentId);
      });

    pendingDetailPromisesRef.current.set(studentId, promise);
    return promise;
  };

  // Slice 1 + Slice 2A Bootstrap: load health, schools, competencies, directory, and hydrate all 5 cohorts
  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    async function bootstrapFromBackend() {
      try {
        const [healthRes, schoolsRes, competenciesRes, studentsRes] = await Promise.all([
          fetchBackendHealth({ signal: controller.signal }),
          fetchSchools({ analytics: true }, { signal: controller.signal }),
          fetchCompetencies({ signal: controller.signal }),
          fetchStudents({ caseStudy: true }, { signal: controller.signal }),
        ]);

        if (cancelled) return;

        const dbConnected = Boolean(healthRes?.data?.database?.connected);
        const adaptedSchools = adaptApiSchoolsToAnalytics(
          schoolsRes?.data,
          ANALYTICS_SCHOOLS
        );
        const hasLiveSchools =
          Array.isArray(schoolsRes?.data) && schoolsRes.data.length > 0;
        const hasLiveCompetencies =
          Array.isArray(competenciesRes?.data) && competenciesRes.data.length > 0;

        if (hasLiveSchools) {
          setApiSchools(adaptedSchools);
        }

        if (hasLiveCompetencies) {
          const adaptedConfig = adaptApiCompetenciesToConfig(
            competenciesRes.data,
            DEFAULT_COMPETENCY_CONFIG
          );
          dbCompetencyConfigRef.current = adaptedConfig;
          if (!hasStoredConfigOverrideRef.current) {
            setCompetencyConfig(adaptedConfig);
          }
        }

        const directoryList =
          Array.isArray(studentsRes?.data) && studentsRes.data.length > 0
            ? studentsRes.data
            : null;
        if (directoryList) {
          setApiStudentDirectory(directoryList);
        }

        const cohortIds = (directoryList || CASE_STUDY_STUDENTS).map((s) => s.id);
        const schoolsSource = hasLiveSchools ? 'neon' : 'mock-fallback';
        const competenciesSource = hasLiveCompetencies
          ? hasStoredConfigOverrideRef.current
            ? 'local-override'
            : 'neon'
          : 'mock-fallback';

        setDataSourceStatus((prev) => ({
          ...prev,
          mode: dbConnected ? 'partial-neon' : 'mock-fallback',
          healthConnected: dbConnected,
          schoolsSource,
          competenciesSource,
          expectedCohortCount: cohortIds.length,
          isLoadingBootstrap: false,
          isHydratingCohorts: true,
          lastError: null,
          lastSyncedAt: new Date().toISOString(),
        }));

        // Safely hydrate all 5 case-study cohorts without crashing if an individual detail call fails
        const settled = await Promise.allSettled(
          cohortIds.map((id) => getOrFetchCohortDetail(id))
        );

        if (cancelled) return;

        const failedCohortIds = [];
        let hydratedCount = 0;
        settled.forEach((result, idx) => {
          if (result.status === 'fulfilled' && result.value?.student) {
            hydratedCount += 1;
          } else {
            failedCohortIds.push(cohortIds[idx]);
          }
        });

        const cohortsSource =
          hydratedCount === cohortIds.length && cohortIds.length > 0
            ? 'neon'
            : hydratedCount > 0
              ? 'partial-neon'
              : 'mock-fallback';

        const overallMode =
          dbConnected &&
          schoolsSource === 'neon' &&
          cohortsSource === 'neon' &&
          (competenciesSource === 'neon' || competenciesSource === 'local-override')
            ? 'neon'
            : hasLiveSchools || hasLiveCompetencies || hydratedCount > 0
              ? 'partial-neon'
              : 'mock-fallback';

        setDataSourceStatus((prev) => ({
          ...prev,
          mode: overallMode,
          cohortsSource,
          hydratedCohortCount: hydratedCount,
          expectedCohortCount: cohortIds.length,
          failedCohortIds,
          isHydratingCohorts: false,
          lastError:
            failedCohortIds.length > 0
              ? `Partial cohort fallback active for: ${failedCohortIds.join(', ')}`
              : null,
          lastSyncedAt: new Date().toISOString(),
        }));
      } catch (err) {
        if (cancelled || err?.name === 'AbortError') return;
        setDataSourceStatus((prev) => ({
          ...prev,
          mode: 'mock-fallback',
          healthConnected: false,
          schoolsSource: 'mock-fallback',
          competenciesSource: hasStoredConfigOverrideRef.current
            ? 'local-override'
            : 'mock-fallback',
          cohortsSource: 'mock-fallback',
          hydratedCohortCount: 0,
          isLoadingBootstrap: false,
          isHydratingCohorts: false,
          lastError: err?.message || 'Backend unavailable; using local mock fallback.',
        }));
      }
    }

    bootstrapFromBackend();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, []);

  useEffect(() => {
    dbStudentDetailsRef.current = dbStudentDetailsById;
  }, [dbStudentDetailsById]);

  useEffect(() => {
    try {
      localStorage.setItem(TNP_STORAGE_KEY, JSON.stringify(tnpProgramEnrollments));
    } catch {
      // Ignore storage write errors
    }
  }, [tnpProgramEnrollments]);

  useEffect(() => {
    if (!hasCustomConfigOverride) return;
    try {
      localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(competencyConfig));
    } catch {
      // Ignore storage write errors
    }
  }, [competencyConfig, hasCustomConfigOverride]);

  useEffect(() => {
    try {
      localStorage.setItem(DATA_STORAGE_KEY, JSON.stringify(students));
    } catch {
      // Ignore storage write errors
    }
  }, [students]);

  useEffect(() => {
    try {
      localStorage.setItem(STUDENT_UI_STORAGE_KEY, JSON.stringify(studentUiState));
    } catch {
      // Ignore storage write errors
    }
  }, [studentUiState]);

  useEffect(() => {
    try {
      localStorage.setItem(REGISTERED_STUDENTS_STORAGE_KEY, JSON.stringify(registeredStudents));
    } catch {
      // Ignore storage write errors
    }
  }, [registeredStudents]);

  const effectiveSchools = apiSchools || ANALYTICS_SCHOOLS || CONFIRMED_SCHOOLS;

  const activeRegisteredStudent = useMemo(
    () => registeredStudents.find((s) => s.id === studentUiState.activeStudentId) || null,
    [registeredStudents, studentUiState.activeStudentId]
  );

  const targetStudentId =
    activeRegisteredStudent?.id ||
    (students.some((s) => s.id === studentUiState.activeStudentId)
      ? studentUiState.activeStudentId
      : students[0]?.id);

  // Fetch active case-study student detail from Neon (reusing shared cohort cache & in-flight promise dedup)
  useEffect(() => {
    if (!targetStudentId || activeRegisteredStudent) {
      setDataSourceStatus((prev) => ({
        ...prev,
        isLoadingActiveStudent: false,
        activeStudentSource: activeRegisteredStudent ? 'local-registration' : prev.activeStudentSource,
      }));
      return undefined;
    }

    if (dbStudentDetailsRef.current[targetStudentId]) {
      setDataSourceStatus((prev) =>
        prev.activeStudentSource === 'neon' && !prev.isLoadingActiveStudent
          ? prev
          : {
              ...prev,
              isLoadingActiveStudent: false,
              activeStudentSource: 'neon',
            }
      );
      return undefined;
    }

    let cancelled = false;

    setDataSourceStatus((prev) => ({
      ...prev,
      isLoadingActiveStudent: true,
    }));

    getOrFetchCohortDetail(targetStudentId)
      .then((result) => {
        if (cancelled) return;
        if (result?.student) {
          setDataSourceStatus((prev) => ({
            ...prev,
            activeStudentSource: 'neon',
            isLoadingActiveStudent: false,
            lastSyncedAt: new Date().toISOString(),
          }));
        } else {
          setDataSourceStatus((prev) => ({
            ...prev,
            activeStudentSource: 'mock-fallback',
            isLoadingActiveStudent: false,
          }));
        }
      })
      .catch((err) => {
        if (cancelled || err?.name === 'AbortError') return;
        setDataSourceStatus((prev) => ({
          ...prev,
          activeStudentSource: 'mock-fallback',
          isLoadingActiveStudent: false,
          lastError: err?.message || 'Student endpoint unavailable; using local mock fallback.',
        }));
      });

    return () => {
      cancelled = true;
    };
  }, [targetStudentId, activeRegisteredStudent]);

  const studentsWithLiveDetails = useMemo(
    () =>
      students.map((s) =>
        dbStudentDetailsById[s.id] ? dbStudentDetailsById[s.id] : s
      ),
    [students, dbStudentDetailsById]
  );

  const institutionalSummary = useMemo(
    () =>
      computeInstitutionalSummary(
        studentsWithLiveDetails,
        effectiveSchools,
        adminSemesterNumber,
        competencyConfig,
        PATHWAY_CATALOG
      ),
    [studentsWithLiveDetails, effectiveSchools, adminSemesterNumber, competencyConfig]
  );

  const tnpSummary = useMemo(
    () =>
      computeTnpSummary(
        studentsWithLiveDetails,
        effectiveSchools,
        tnpSemesterNumber,
        competencyConfig,
        PATHWAY_CATALOG,
        TNP_TRAINING_PROGRAMS,
        tnpProgramEnrollments
      ),
    [studentsWithLiveDetails, effectiveSchools, tnpSemesterNumber, competencyConfig, tnpProgramEnrollments]
  );

  const allStudentProfiles = useMemo(
    () => [...registeredStudents, ...studentsWithLiveDetails],
    [registeredStudents, studentsWithLiveDetails]
  );

  const activeStudent = useMemo(
    () =>
      activeRegisteredStudent ||
      dbStudentDetailsById[targetStudentId] ||
      students.find((s) => s.id === targetStudentId) ||
      students[0],
    [activeRegisteredStudent, dbStudentDetailsById, students, targetStudentId]
  );

  const activeSemesterNumber = studentUiState.activeSemesterNumber || 6;

  const activeStudentSnapshot = useMemo(() => {
    const baseSnapshot = getHistoricalSnapshot(
      activeStudent,
      activeSemesterNumber,
      competencyConfig,
      PATHWAY_CATALOG
    );
    if (!baseSnapshot) return null;

    // Prefer database-provided recommendedFacultySessions when available
    const dbFacultySessions =
      activeStudent?.semesterFacultySessions?.[baseSnapshot.semesterNumber];
    if (Array.isArray(dbFacultySessions) && dbFacultySessions.length > 0) {
      return {
        ...baseSnapshot,
        recommendedFacultySessions: dbFacultySessions,
      };
    }

    return baseSnapshot;
  }, [activeStudent, activeSemesterNumber, competencyConfig]);

  const activeStudentActivities = useMemo(
    () => studentUiState.enrolledActivities?.[activeStudent?.id] || [],
    [studentUiState.enrolledActivities, activeStudent?.id]
  );

  const setActiveStudentId = (studentId) => {
    setStudentUiState((prev) => ({
      ...prev,
      activeStudentId: studentId,
    }));
  };

  const setActiveSemesterNumber = (semesterNumber) => {
    const clamped = Math.max(1, Math.min(8, Number(semesterNumber) || 1));
    setStudentUiState((prev) => ({
      ...prev,
      activeSemesterNumber: clamped,
    }));
  };

  const enrollInActivity = (studentId, catalogItem, semesterNumber) => {
    setStudentUiState((prev) => {
      const existing = prev.enrolledActivities?.[studentId] || [];
      if (existing.some((item) => item.id === catalogItem.id)) {
        return prev;
      }
      const nextEntry = {
        id: catalogItem.id,
        title: catalogItem.title,
        dimensionId: catalogItem.dimensionId,
        duration: catalogItem.duration,
        format: catalogItem.format,
        enrolledAtSemester: semesterNumber,
        status: 'Enrolled (Demo)',
      };
      return {
        ...prev,
        enrolledActivities: {
          ...prev.enrolledActivities,
          [studentId]: [nextEntry, ...existing],
        },
      };
    });
  };

  const toggleActivityCompletion = (studentId, activityId) => {
    setStudentUiState((prev) => {
      const existing = prev.enrolledActivities?.[studentId] || [];
      const updated = existing.map((item) =>
        item.id === activityId
          ? {
              ...item,
              status:
                item.status === 'Completed (Demo)'
                  ? 'Enrolled (Demo)'
                  : 'Completed (Demo)',
            }
          : item
      );
      return {
        ...prev,
        enrolledActivities: {
          ...prev.enrolledActivities,
          [studentId]: updated,
        },
      };
    });
  };

  const updateCompetencyConfig = (updater) => {
    hasStoredConfigOverrideRef.current = true;
    setHasCustomConfigOverride(true);
    setCompetencyConfig((prev) => (typeof updater === 'function' ? updater(prev) : updater));
  };

  const enrollStudentInTnpProgram = (programId, studentId, semesterNumber) => {
    setTnpProgramEnrollments((prev) => {
      const currentList = prev[programId] || [];
      if (currentList.some((item) => item.studentId === studentId)) {
        return prev;
      }
      return {
        ...prev,
        [programId]: [
          ...currentList,
          {
            studentId,
            status: 'Enrolled (Demo)',
            enrolledSemester: semesterNumber,
          },
        ],
      };
    });
  };

  const toggleTnpStudentCompletion = (programId, studentId) => {
    setTnpProgramEnrollments((prev) => {
      const currentList = prev[programId] || [];
      return {
        ...prev,
        [programId]: currentList.map((item) =>
          item.studentId === studentId
            ? {
                ...item,
                status:
                  item.status === 'Completed (Demo)'
                    ? 'Enrolled (Demo)'
                    : 'Completed (Demo)',
              }
            : item
        ),
      };
    });
  };

  const registerNewStudent = ({ basicInfo, freshersProfile = {}, pendingFiles = {} }) => {
    const { id, registrationCode } = generateUniqueRegistrationIds();
    const schoolId = freshersProfile.schoolId || '';
    const schoolObj = schoolId ? REGISTRATION_SCHOOL_BY_ID[schoolId] : null;
    const schoolName = schoolObj ? schoolObj.name : 'School Not Selected (Optional)';
    const cleanProgram = freshersProfile.course?.trim() || 'Program Not Selected (Optional)';
    const cleanDepartment = freshersProfile.department?.trim() || '';

    const newUrls = {};
    const storedDocs = (freshersProfile.documents || []).map((doc) => {
      const fileObj = pendingFiles[doc.id];
      if (fileObj && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
        newUrls[doc.id] = URL.createObjectURL(fileObj);
      }
      return {
        id: doc.id,
        docType: doc.docType,
        fileName: doc.fileName,
        fileSize: doc.fileSize,
        mimeType: doc.mimeType,
        uploadedAt: doc.uploadedAt,
      };
    });

    if (Object.keys(newUrls).length > 0) {
      setSessionDocumentUrls((prev) => ({ ...prev, ...newUrls }));
    }

    const newStudentRecord = {
      id,
      isIllustrative: true,
      isNewRegistration: true,
      registrationData: {
        registrationCode,
        registeredAt: new Date().toISOString(),
        email: basicInfo.email?.trim() || '',
        phone: basicInfo.phone?.trim() || '',
      },
      freshersProfile: {
        ...freshersProfile,
        schoolId,
        department: cleanDepartment,
        course: freshersProfile.course?.trim() || '',
        documents: storedDocs,
      },
      studentInfo: {
        name: basicInfo.fullName.trim(),
        enrollmentNo: registrationCode,
        schoolId,
        schoolName,
        department: cleanDepartment,
        program: cleanProgram,
        cohort: 'Freshers Entry (Local Session)',
        mentorLabel: 'Pending Mentor Assignment',
        careerTrack: freshersProfile.careerInterest?.trim() || 'To Be Explored',
      },
      initialBaseline: {
        registrationDate: new Date().toISOString().slice(0, 10),
        recommendedSchoolId: null,
        diagnosticSummary: 'Initial diagnostic assessment has not been taken yet.',
        scores: null,
      },
      semesters: [
        {
          semesterNumber: 1,
          academicYear: 1,
          yearLabel: 'First Year',
          semesterCode: 'Sem I',
          cycleLabel: 'New Student Entry',
          sgpa: null,
          cgpa: null,
          journeyStage: 'Registration & Freshers Profile',
          scores: null,
          assessmentSummary:
            'New student registration completed. Competency assessment scores are pending initial evaluation.',
          completedInterventions: [],
          projectsAndAchievements: [],
          pathwayUpdate:
            'Complete an initial competency assessment to generate personalized skill-gap recommendations.',
        },
      ],
      finalProfileSummary: null,
    };

    setRegisteredStudents((prev) => [newStudentRecord, ...prev]);
    setStudentUiState((prev) => ({
      ...prev,
      activeStudentId: id,
      activeSemesterNumber: 1,
    }));

    return newStudentRecord;
  };

  const updateRegisteredStudentProfile = (
    studentId,
    { basicInfo, freshersProfile = {}, newFiles = {}, removedDocIds = [] }
  ) => {
    const schoolId = freshersProfile.schoolId || '';
    const schoolObj = schoolId ? REGISTRATION_SCHOOL_BY_ID[schoolId] : null;
    const schoolName = schoolObj ? schoolObj.name : 'School Not Selected (Optional)';
    const cleanProgram = freshersProfile.course?.trim() || 'Program Not Selected (Optional)';
    const cleanDepartment = freshersProfile.department?.trim() || '';

    setSessionDocumentUrls((prev) => {
      const next = { ...prev };
      for (const remId of removedDocIds) {
        if (next[remId] && typeof URL !== 'undefined') {
          URL.revokeObjectURL(next[remId]);
        }
        delete next[remId];
      }
      for (const [docId, fileObj] of Object.entries(newFiles)) {
        if (fileObj && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
          next[docId] = URL.createObjectURL(fileObj);
        }
      }
      return next;
    });

    const cleanDocs = (freshersProfile.documents || []).map((doc) => ({
      id: doc.id,
      docType: doc.docType,
      fileName: doc.fileName,
      fileSize: doc.fileSize,
      mimeType: doc.mimeType,
      uploadedAt: doc.uploadedAt,
    }));

    setRegisteredStudents((prev) =>
      prev.map((student) => {
        if (student.id !== studentId) return student;
        return {
          ...student,
          registrationData: {
            ...student.registrationData,
            email: basicInfo?.email !== undefined ? basicInfo.email.trim() : student.registrationData?.email || '',
            phone: basicInfo?.phone !== undefined ? basicInfo.phone.trim() : student.registrationData?.phone || '',
          },
          freshersProfile: {
            ...freshersProfile,
            schoolId,
            department: cleanDepartment,
            course: freshersProfile.course?.trim() || '',
            documents: cleanDocs,
          },
          studentInfo: {
            ...student.studentInfo,
            name: basicInfo?.fullName?.trim() || student.studentInfo.name,
            schoolId,
            schoolName,
            department: cleanDepartment,
            program: cleanProgram,
            careerTrack: freshersProfile.careerInterest?.trim() || 'To Be Explored',
          },
        };
      })
    );
  };

  const submitStudentAssessment = (studentId, semesterNumber, answersMap) => {
    const targetStudent = registeredStudents.find((s) => s.id === studentId);
    if (!targetStudent) {
      return { ok: false, reason: 'case-study-locked' };
    }

    const semNum = Math.max(1, Math.min(8, Number(semesterNumber) || 1));
    const academicYear = Math.ceil(semNum / 2);
    const YEAR_LABELS = ['First Year', 'Second Year', 'Third Year', 'Fourth Year'];
    const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

    const normalizedScores = {};
    for (const dim of competencyConfig.dimensions || []) {
      const rawVal = Number(answersMap?.[dim.id]);
      normalizedScores[dim.id] = Number.isFinite(rawVal)
        ? Math.max(0, Math.min(100, Math.round(rawVal)))
        : 60;
    }

    const overallScore = calculateWeightedScore(normalizedScores, competencyConfig);
    const level = getCompetencyLevel(overallScore, competencyConfig);
    const gaps = analyzeSkillGaps(normalizedScores, academicYear, competencyConfig);
    const topGaps = gaps.filter((g) => (g.gap ?? 0) > 0).slice(0, 2);
    const topStrengths = [...gaps].sort((a, b) => (b.score ?? 0) - (a.score ?? 0)).slice(0, 2);

    const summaryText =
      `Submitted ${semNum === 1 ? 'Initial Baseline / ' : ''}Sem ${ROMAN[semNum]} assessment via STUDENTPULSE (${overallScore}/100 · ${level.shortLabel}). ` +
      `Strongest dimensions: ${topStrengths.map((s) => `${s.name} (${s.score})`).join(', ')}.`;

    const pathwayText =
      topGaps.length > 0
        ? `Prioritize ${topGaps.map((g) => `${g.name} (-${g.gap} pts vs Year ${academicYear} target)`).join(' and ')} interventions.`
        : `Meets or exceeds Year ${academicYear} competency benchmarks across all seven dimensions.`;

    const submittedAt = new Date().toISOString();

    setRegisteredStudents((prev) =>
      prev.map((student) => {
        if (student.id !== studentId) return student;

        const existingSemesters = Array.isArray(student.semesters) ? student.semesters : [];
        const existingTarget = existingSemesters.find((s) => s.semesterNumber === semNum);

        const updatedSemRecord = {
          semesterNumber: semNum,
          academicYear,
          yearLabel: YEAR_LABELS[academicYear - 1] || 'First Year',
          semesterCode: `Sem ${ROMAN[semNum]}`,
          cycleLabel:
            semNum === 1
              ? 'Initial Baseline / Sem I Assessment'
              : `Submitted Sem ${ROMAN[semNum]} Evaluation`,
          sgpa: existingTarget?.sgpa ?? null,
          cgpa: existingTarget?.cgpa ?? null,
          journeyStage:
            semNum === 1
              ? 'Baseline Competency Profile'
              : `Year ${academicYear} Competency Evaluation`,
          scores: normalizedScores,
          assessmentStatus: 'Completed',
          submittedAt,
          assessmentSummary: summaryText,
          completedInterventions: existingTarget?.completedInterventions || [],
          projectsAndAchievements: existingTarget?.projectsAndAchievements || [],
          pathwayUpdate: pathwayText,
        };

        // Preserve all other semester records untouched (never overwrite prior history)
        const preservedOthers = existingSemesters.filter((s) => s.semesterNumber !== semNum);
        const nextSemesters = [...preservedOthers, updatedSemRecord].sort(
          (a, b) => a.semesterNumber - b.semesterNumber
        );

        const shouldSetBaseline =
          semNum === 1 && !hasAssessmentScores(student.initialBaseline?.scores);

        return {
          ...student,
          initialBaseline: shouldSetBaseline
            ? {
                registrationDate:
                  student.initialBaseline?.registrationDate || submittedAt.slice(0, 10),
                recommendedSchoolId: student.studentInfo?.schoolId || null,
                diagnosticSummary: summaryText,
                scores: { ...normalizedScores },
              }
            : student.initialBaseline,
          semesters: nextSemesters,
        };
      })
    );

    setStudentUiState((prev) => ({
      ...prev,
      activeStudentId: studentId,
      activeSemesterNumber: semNum,
    }));

    return {
      ok: true,
      semesterNumber: semNum,
      overallScore,
      level,
    };
  };

  const resetAllDemoData = () => {
    hasStoredConfigOverrideRef.current = false;
    setHasCustomConfigOverride(false);
    setCompetencyConfig(dbCompetencyConfigRef.current || DEFAULT_COMPETENCY_CONFIG);
    setStudents(CASE_STUDY_STUDENTS);
    setRegisteredStudents([]);
    setSessionDocumentUrls((prev) => {
      if (typeof URL !== 'undefined') {
        Object.values(prev).forEach((url) => URL.revokeObjectURL(url));
      }
      return {};
    });
    setStudentUiState(DEFAULT_STUDENT_UI);
    setAssessmentCycles(DEFAULT_ASSESSMENT_CYCLES);
    setAdminSemesterNumber(6);
    setTnpSemesterNumber(6);
    setTnpProgramEnrollments(DEFAULT_TNP_ENROLLMENTS);
    try {
      localStorage.removeItem(CONFIG_STORAGE_KEY);
      localStorage.removeItem(DATA_STORAGE_KEY);
      localStorage.removeItem(STUDENT_UI_STORAGE_KEY);
      localStorage.removeItem(TNP_STORAGE_KEY);
      localStorage.removeItem(REGISTERED_STUDENTS_STORAGE_KEY);
    } catch {
      // Ignore storage removal errors
    }
  };

  const value = {
    schools: effectiveSchools,
    apiStudentDirectory,
    dataSourceStatus,
    competencyConfig,
    updateCompetencyConfig,
    students: studentsWithLiveDetails,
    setStudents,
    registeredStudents,
    allStudentProfiles,
    sessionDocumentUrls,
    registerNewStudent,
    updateRegisteredStudentProfile,
    submitStudentAssessment,
    activeStudent,
    activeStudentId: activeStudent?.id,
    activeSemesterNumber,
    activeStudentSnapshot,
    activeStudentActivities,
    setActiveStudentId,
    setActiveSemesterNumber,
    enrollInActivity,
    toggleActivityCompletion,
    pathwayCatalog: PATHWAY_CATALOG,
    diagnosticPrompts: INITIAL_DIAGNOSTIC_PROMPTS,
    assessmentCycles,
    setAssessmentCycles,
    adminSemesterNumber,
    setAdminSemesterNumber,
    institutionalSummary,
    facultyCoordinators: FACULTY_COORDINATORS_DEMO,
    tnpSemesterNumber,
    setTnpSemesterNumber,
    tnpSummary,
    tnpProgramEnrollments,
    enrollStudentInTnpProgram,
    toggleTnpStudentCompletion,
    tnpPrograms: TNP_TRAINING_PROGRAMS,
    tnpOpportunities: TNP_OPPORTUNITIES,
    resetAllDemoData,
  };

  return <EcosystemContext.Provider value={value}>{children}</EcosystemContext.Provider>;
}

export function useEcosystem() {
  const context = useContext(EcosystemContext);
  if (!context) {
    throw new Error('useEcosystem must be used within an EcosystemProvider');
  }
  return context;
}
