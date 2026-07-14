-- CreateTable
CREATE TABLE "AssessmentSession" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "sessionId" TEXT NOT NULL,
    "startedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" DATETIME,
    "status" TEXT NOT NULL DEFAULT 'STARTED',
    "completionPercentage" REAL NOT NULL DEFAULT 0,
    "device" TEXT,
    "browser" TEXT,
    "trafficSource" TEXT,
    "landingPageVersion" TEXT DEFAULT 'v1',
    "assessmentVersion" TEXT DEFAULT 'v1',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "AssessmentQuestion" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "section" TEXT NOT NULL,
    "questionNumber" INTEGER NOT NULL,
    "question" TEXT NOT NULL,
    "questionType" TEXT NOT NULL,
    "options" TEXT NOT NULL,
    "displayOrder" INTEGER NOT NULL,
    "isRequired" BOOLEAN NOT NULL DEFAULT true,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "signals" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "AssessmentResponse" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "assessmentSessionId" TEXT NOT NULL,
    "questionId" TEXT NOT NULL,
    "selectedOption" TEXT,
    "textResponse" TEXT,
    "responseTime" INTEGER,
    "answerChanged" BOOLEAN NOT NULL DEFAULT false,
    "previousAnswer" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AssessmentResponse_assessmentSessionId_fkey" FOREIGN KEY ("assessmentSessionId") REFERENCES "AssessmentSession" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "AssessmentResponse_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "AssessmentQuestion" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Reflection" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "assessmentSessionId" TEXT NOT NULL,
    "surprised" BOOLEAN,
    "reflection" TEXT,
    "emotion" TEXT,
    "submittedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Reflection_assessmentSessionId_fkey" FOREIGN KEY ("assessmentSessionId") REFERENCES "AssessmentSession" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "CareerSnapshot" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "assessmentSessionId" TEXT NOT NULL,
    "visibilityScore" REAL NOT NULL DEFAULT 0,
    "networkScore" REAL NOT NULL DEFAULT 0,
    "opportunityScore" REAL NOT NULL DEFAULT 0,
    "growthScore" REAL NOT NULL DEFAULT 0,
    "visibilityLabel" TEXT NOT NULL DEFAULT 'Early Stage',
    "networkLabel" TEXT NOT NULL DEFAULT 'Early Stage',
    "opportunityLabel" TEXT NOT NULL DEFAULT 'Early Stage',
    "growthLabel" TEXT NOT NULL DEFAULT 'Early Stage',
    "careerArchetype" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "strengths" TEXT NOT NULL,
    "growthAreas" TEXT NOT NULL,
    "nextSteps" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "CareerSnapshot_assessmentSessionId_fkey" FOREIGN KEY ("assessmentSessionId") REFERENCES "AssessmentSession" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Recommendation" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "snapshotId" TEXT NOT NULL,
    "priority" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "completed" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Recommendation_snapshotId_fkey" FOREIGN KEY ("snapshotId") REFERENCES "CareerSnapshot" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "BehaviorEvent" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "sessionId" TEXT NOT NULL,
    "event" TEXT NOT NULL,
    "questionId" TEXT,
    "previousValue" TEXT,
    "newValue" TEXT,
    "timeSpent" INTEGER,
    "device" TEXT,
    "browser" TEXT,
    "page" TEXT,
    "timestamp" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "BehaviorEvent_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "AssessmentSession" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "FoundingMember" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "email" TEXT NOT NULL,
    "assessmentSessionId" TEXT,
    "consent" BOOLEAN NOT NULL DEFAULT true,
    "interviewInterest" BOOLEAN NOT NULL DEFAULT false,
    "joinedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "emailVerified" BOOLEAN NOT NULL DEFAULT false,
    "source" TEXT,
    CONSTRAINT "FoundingMember_assessmentSessionId_fkey" FOREIGN KEY ("assessmentSessionId") REFERENCES "AssessmentSession" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "InterviewCandidate" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "assessmentSessionId" TEXT NOT NULL,
    "priorityScore" REAL NOT NULL DEFAULT 0,
    "reason" TEXT,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "assignedTo" TEXT,
    "notes" TEXT,
    "suggestedQuestions" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "InterviewCandidate_assessmentSessionId_fkey" FOREIGN KEY ("assessmentSessionId") REFERENCES "AssessmentSession" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ResearchInsight" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "category" TEXT NOT NULL,
    "title" TEXT,
    "description" TEXT NOT NULL,
    "source" TEXT,
    "confidence" REAL DEFAULT 0.5,
    "status" TEXT NOT NULL DEFAULT 'NEEDS_RESEARCH',
    "tags" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "QuoteLibrary" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "assessmentSessionId" TEXT,
    "quote" TEXT NOT NULL,
    "emotion" TEXT,
    "theme" TEXT,
    "persona" TEXT,
    "approved" BOOLEAN NOT NULL DEFAULT false,
    "tags" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "ProductDecision" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "evidence" TEXT,
    "decisionDate" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "owner" TEXT,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "hypothesis" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateIndex
CREATE UNIQUE INDEX "AssessmentSession_sessionId_key" ON "AssessmentSession"("sessionId");

-- CreateIndex
CREATE UNIQUE INDEX "Reflection_assessmentSessionId_key" ON "Reflection"("assessmentSessionId");

-- CreateIndex
CREATE UNIQUE INDEX "CareerSnapshot_assessmentSessionId_key" ON "CareerSnapshot"("assessmentSessionId");

-- CreateIndex
CREATE UNIQUE INDEX "FoundingMember_email_key" ON "FoundingMember"("email");

-- CreateIndex
CREATE UNIQUE INDEX "FoundingMember_assessmentSessionId_key" ON "FoundingMember"("assessmentSessionId");

-- CreateIndex
CREATE UNIQUE INDEX "InterviewCandidate_assessmentSessionId_key" ON "InterviewCandidate"("assessmentSessionId");
