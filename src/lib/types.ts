export type DecisionStatus = 'draft' | 'locked' | 'reviewed';

export type ImportanceLevel = 'critical' | 'high' | 'medium' | 'low';

export type AssumptionStatus = 'untested' | 'validated' | 'invalidated';

export type OutcomeQuality = 'favorable' | 'unfavorable' | 'mixed';

export type ResponseEpistemicType = 'RECORDED' | 'AI_INTERPRETATION' | 'UNKNOWN';

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Assumption {
  id: string;
  decisionId: string;
  statement: string;
  confidencePct: number; // 0-100
  importance: ImportanceLevel;
  evidence: string;
  status: AssumptionStatus;
  reviewNotes?: string;
}

export interface Alternative {
  id: string;
  decisionId: string;
  title: string;
  description: string;
  rejectionReason: string;
}

export interface Risk {
  id: string;
  decisionId: string;
  scenario: string;
  mitigation: string;
  isPreMortemOrigin: boolean;
  materialized?: boolean;
}

export interface Prediction {
  id: string;
  decisionId: string;
  statement: string;
  confidencePct: number; // 0-100
  expectedDate: string; // ISO date
  expectedOutcome: string;
  actualOutcome?: string;
  isCorrect?: boolean | null; // true, false, or null if pending
}

export interface Outcome {
  id: string;
  decisionId: string;
  recordedAt: string;
  actualOutcome: string;
  whatHappened: string;
  unexpectedEvents: string;
  lessonsLearned: string;
  decisionQualityReflection: string;
  outcomeQualityAssessment: OutcomeQuality;
  predictionAccuracyRate?: number;
}

export interface TimelineEvent {
  id: string;
  decisionId: string;
  date: string;
  type: 'created' | 'locked' | 'update' | 'reviewed';
  title: string;
  summary: string;
}

export interface Decision {
  id: string;
  number: number;
  title: string;
  category: 'Career' | 'Engineering' | 'Investment' | 'Product' | 'Life' | 'Strategy';
  context: string;
  goals: string;
  reasoning: string;
  status: DecisionStatus;
  createdAt: string;
  lockedAt?: string;
  reviewDate: string;
  immutableHash?: string;
  tags: string[];
  assumptions: Assumption[];
  alternatives: Alternative[];
  risks: Risk[];
  predictions: Prediction[];
  outcome?: Outcome;
  timeline: TimelineEvent[];
  isDemo?: boolean; // Clearly demarcates sample records from real user data
}

export interface PastSelfMessage {
  id: string;
  role: 'user' | 'past-self' | 'system';
  content: string;
  timestamp: string;
  epistemicType: ResponseEpistemicType;
  recordedQuotes?: { label: string; quote: string }[];
  aiInterpretation?: string;
  unknownNotice?: string;
}

export interface CalibrationBucket {
  bucketName: string;
  confidenceMin: number;
  confidenceMax: number;
  midPoint: number;
  totalPredictions: number;
  correctPredictions: number;
  actualFrequencyPct: number | null;
}

export interface CalibrationResult {
  hasSufficientData: boolean;
  brierScore: number | null;
  totalResolvedPredictions: number;
  totalPendingPredictions: number;
  overallAccuracyPct: number | null;
  buckets: CalibrationBucket[];
}

export interface DecisionPattern {
  id: string;
  category: 'Recurring Assumption' | 'Risk Materialization' | 'Timeline Estimation' | 'Confidence Calibration';
  observation: string;
  frequency: string;
  evidenceDecisions: { id: string; number: number; title: string }[];
  implication: string;
}
