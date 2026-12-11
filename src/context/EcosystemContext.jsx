import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { DEFAULT_COMPETENCY_CONFIG } from '../config/competencyConfig';
import { CONFIRMED_SCHOOLS } from '../config/schoolsConfig';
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
  computeInstitutionalSummary,
  computeTnpSummary,
  getHistoricalSnapshot,
} from '../utils/competencyEngine';

const CONFIG_STORAGE_KEY = 'mit_adt_elevate_config_v1';
const DATA_STORAGE_KEY = 'mit_adt_elevate_data_v1';
const STUDENT_UI_STORAGE_KEY = 'mit_adt_elevate_student_ui_v1';
const TNP_STORAGE_KEY = 'mit_adt_elevate_tnp_v1';

const DEFAULT_TNP_ENROLLMENTS = {
  'tnp-prog-1': [{ studentId: 'aarav-sharma', status: 'Completed (Demo)', enrolledSemester: 6 }],
  'tnp-prog-2': [{ studentId: 'rohan-patil', status: 'Enrolled (Demo)', enrolledSemester: 6 }],
  'tnp-prog-3': [{ studentId: 'ananya-deshmukh', status: 'Completed (Demo)', enrolledSemester: 6 }],
  'tnp-prog-4': [{ studentId: 'meera-kulkarni', status: 'Enrolled (Demo)', enrolledSemester: 6 }],
};

const DEFAULT_STUDENT_UI = {
  activeStudentId: 'aarav-sharma',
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
  // Note: LocalStorage state is browser/device-specific and does not sync across devices.
  // Fresh devices (including deployed Vercel instances) always boot cleanly from bundled defaults.
  const [competencyConfig, setCompetencyConfig] = useState(() =>
    readStoredJson(CONFIG_STORAGE_KEY, DEFAULT_COMPETENCY_CONFIG)
  );

  const [students, setStudents] = useState(() =>
    readStoredJson(DATA_STORAGE_KEY, CASE_STUDY_STUDENTS)
  );

  const [studentUiState, setStudentUiState] = useState(() =>
    readStoredJson(STUDENT_UI_STORAGE_KEY, DEFAULT_STUDENT_UI)
  );

  const [assessmentCycles, setAssessmentCycles] = useState(DEFAULT_ASSESSMENT_CYCLES);
  const [adminSemesterNumber, setAdminSemesterNumber] = useState(6);
  const [tnpSemesterNumber, setTnpSemesterNumber] = useState(6);
  const [tnpProgramEnrollments, setTnpProgramEnrollments] = useState(() =>
    readStoredJson(TNP_STORAGE_KEY, DEFAULT_TNP_ENROLLMENTS)
  );

  const institutionalSummary = useMemo(
    () =>
      computeInstitutionalSummary(
        students,
        CONFIRMED_SCHOOLS,
        adminSemesterNumber,
        competencyConfig,
        PATHWAY_CATALOG
      ),
    [students, adminSemesterNumber, competencyConfig]
  );

  const tnpSummary = useMemo(
    () =>
      computeTnpSummary(
        students,
        CONFIRMED_SCHOOLS,
        tnpSemesterNumber,
        competencyConfig,
        PATHWAY_CATALOG,
        TNP_TRAINING_PROGRAMS,
        tnpProgramEnrollments
      ),
    [students, tnpSemesterNumber, competencyConfig, tnpProgramEnrollments]
  );

  useEffect(() => {
    try {
      localStorage.setItem(TNP_STORAGE_KEY, JSON.stringify(tnpProgramEnrollments));
    } catch {
      // Ignore storage write errors
    }
  }, [tnpProgramEnrollments]);

  useEffect(() => {
    try {
      localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(competencyConfig));
    } catch {
      // Ignore storage write errors
    }
  }, [competencyConfig]);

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

  const activeStudent = useMemo(
    () =>
      students.find((s) => s.id === studentUiState.activeStudentId) ||
      students[0],
    [students, studentUiState.activeStudentId]
  );

  const activeSemesterNumber = studentUiState.activeSemesterNumber || 6;

  const activeStudentSnapshot = useMemo(
    () =>
      getHistoricalSnapshot(
        activeStudent,
        activeSemesterNumber,
        competencyConfig,
        PATHWAY_CATALOG
      ),
    [activeStudent, activeSemesterNumber, competencyConfig]
  );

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

  const resetAllDemoData = () => {
    setCompetencyConfig(DEFAULT_COMPETENCY_CONFIG);
    setStudents(CASE_STUDY_STUDENTS);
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
    } catch {
      // Ignore storage removal errors
    }
  };

  const value = {
    schools: CONFIRMED_SCHOOLS,
    competencyConfig,
    updateCompetencyConfig,
    students,
    setStudents,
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
