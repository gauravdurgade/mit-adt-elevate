-- CreateTable
CREATE TABLE "School" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "shortName" TEXT NOT NULL,
    "enabledForRegistration" BOOLEAN NOT NULL DEFAULT true,
    "enabledForAnalytics" BOOLEAN NOT NULL DEFAULT false,
    "hasCaseStudy" BOOLEAN NOT NULL DEFAULT false,
    "departments" JSONB,
    "courses" JSONB,
    "samplePrograms" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "School_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Student" (
    "id" TEXT NOT NULL,
    "registrationCode" TEXT,
    "enrollmentNo" TEXT,
    "name" TEXT NOT NULL,
    "email" TEXT,
    "phone" TEXT,
    "program" TEXT,
    "department" TEXT,
    "cohort" TEXT,
    "mentorLabel" TEXT,
    "careerTrack" TEXT,
    "careerInterests" JSONB,
    "isCaseStudy" BOOLEAN NOT NULL DEFAULT false,
    "isAlternativeJourney" BOOLEAN NOT NULL DEFAULT false,
    "journeyBadge" TEXT,
    "freshersProfile" JSONB,
    "diagnosticSummary" TEXT,
    "initialBaseline" JSONB,
    "finalProfileSummary" JSONB,
    "schoolId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Student_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Competency" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "shortName" TEXT NOT NULL,
    "description" TEXT,
    "weight" DOUBLE PRECISION NOT NULL,
    "displayOrder" INTEGER NOT NULL,
    "rubricBands" JSONB,
    "yearTargets" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Competency_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Assessment" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "semesterNumber" INTEGER NOT NULL,
    "academicYear" INTEGER NOT NULL,
    "yearLabel" TEXT NOT NULL,
    "semesterCode" TEXT NOT NULL,
    "cycleLabel" TEXT,
    "assessmentType" TEXT NOT NULL DEFAULT 'SEMESTER',
    "status" TEXT NOT NULL DEFAULT 'COMPLETED',
    "sgpa" DOUBLE PRECISION,
    "cgpa" DOUBLE PRECISION,
    "overallScore" DOUBLE PRECISION,
    "journeyStage" TEXT,
    "assessmentSummary" TEXT,
    "sportsEvidence" TEXT,
    "careerEvidenceNote" TEXT,
    "pathwayUpdate" TEXT,
    "completedInterventions" JSONB,
    "projectsAndAchievements" JSONB,
    "submittedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Assessment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AssessmentResult" (
    "id" TEXT NOT NULL,
    "assessmentId" TEXT NOT NULL,
    "competencyId" TEXT NOT NULL,
    "score" DOUBLE PRECISION NOT NULL,
    "targetScore" DOUBLE PRECISION,
    "gapPoints" DOUBLE PRECISION,
    "proficiencyLevel" TEXT,
    "evidenceNote" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AssessmentResult_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LearningPathway" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "schoolId" TEXT,
    "semesterNumber" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "summary" TEXT,
    "recommendedFacultySessions" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LearningPathway_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LearningActivity" (
    "id" TEXT NOT NULL,
    "pathwayId" TEXT,
    "studentId" TEXT NOT NULL,
    "competencyId" TEXT,
    "catalogCode" TEXT,
    "title" TEXT NOT NULL,
    "format" TEXT,
    "duration" TEXT,
    "sourceType" TEXT NOT NULL DEFAULT 'CATALOG',
    "status" TEXT NOT NULL DEFAULT 'ENROLLED',
    "enrolledSemester" INTEGER,
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LearningActivity_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "School_code_key" ON "School"("code");

-- CreateIndex
CREATE UNIQUE INDEX "Student_registrationCode_key" ON "Student"("registrationCode");

-- CreateIndex
CREATE UNIQUE INDEX "Student_enrollmentNo_key" ON "Student"("enrollmentNo");

-- CreateIndex
CREATE INDEX "Student_schoolId_idx" ON "Student"("schoolId");

-- CreateIndex
CREATE INDEX "Student_isCaseStudy_idx" ON "Student"("isCaseStudy");

-- CreateIndex
CREATE INDEX "Assessment_studentId_idx" ON "Assessment"("studentId");

-- CreateIndex
CREATE UNIQUE INDEX "Assessment_studentId_semesterNumber_key" ON "Assessment"("studentId", "semesterNumber");

-- CreateIndex
CREATE INDEX "AssessmentResult_competencyId_idx" ON "AssessmentResult"("competencyId");

-- CreateIndex
CREATE UNIQUE INDEX "AssessmentResult_assessmentId_competencyId_key" ON "AssessmentResult"("assessmentId", "competencyId");

-- CreateIndex
CREATE INDEX "LearningPathway_schoolId_idx" ON "LearningPathway"("schoolId");

-- CreateIndex
CREATE UNIQUE INDEX "LearningPathway_studentId_semesterNumber_key" ON "LearningPathway"("studentId", "semesterNumber");

-- CreateIndex
CREATE INDEX "LearningActivity_studentId_idx" ON "LearningActivity"("studentId");

-- CreateIndex
CREATE INDEX "LearningActivity_pathwayId_idx" ON "LearningActivity"("pathwayId");

-- CreateIndex
CREATE INDEX "LearningActivity_competencyId_idx" ON "LearningActivity"("competencyId");

-- AddForeignKey
ALTER TABLE "Student" ADD CONSTRAINT "Student_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "School"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Assessment" ADD CONSTRAINT "Assessment_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "Student"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AssessmentResult" ADD CONSTRAINT "AssessmentResult_assessmentId_fkey" FOREIGN KEY ("assessmentId") REFERENCES "Assessment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AssessmentResult" ADD CONSTRAINT "AssessmentResult_competencyId_fkey" FOREIGN KEY ("competencyId") REFERENCES "Competency"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LearningPathway" ADD CONSTRAINT "LearningPathway_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "Student"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LearningPathway" ADD CONSTRAINT "LearningPathway_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "School"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LearningActivity" ADD CONSTRAINT "LearningActivity_pathwayId_fkey" FOREIGN KEY ("pathwayId") REFERENCES "LearningPathway"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LearningActivity" ADD CONSTRAINT "LearningActivity_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "Student"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LearningActivity" ADD CONSTRAINT "LearningActivity_competencyId_fkey" FOREIGN KEY ("competencyId") REFERENCES "Competency"("id") ON DELETE SET NULL ON UPDATE CASCADE;
