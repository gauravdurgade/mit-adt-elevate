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
import { getHistoricalSnapshot } from '../utils/competencyEngine';

const CONFIG_STORAGE_KEY = 'mit_adt_elevate_config_v1';
const DATA_STORAGE_KEY = 'mit_adt_elevate_data_v1';
const STUDENT_UI_STORAGE_KEY = 'mit_adt_elevate_student_ui_v1';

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

  const resetAllDemoData = () => {
    setCompetencyConfig(DEFAULT_COMPETENCY_CONFIG);
    setStudents(CASE_STUDY_STUDENTS);
    setStudentUiState(DEFAULT_STUDENT_UI);
    setAssessmentCycles(DEFAULT_ASSESSMENT_CYCLES);
    try {
      localStorage.removeItem(CONFIG_STORAGE_KEY);
      localStorage.removeItem(DATA_STORAGE_KEY);
      localStorage.removeItem(STUDENT_UI_STORAGE_KEY);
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
    facultyCoordinators: FACULTY_COORDINATORS_DEMO,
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
