/**
 * Pluggable AI Provider Interface for PAST SELF
 * Allows seamless switching between local heuristic engine, Gemini, and OpenAI
 */

export interface ExtractedDecisionData {
  title: string;
  category: 'Career' | 'Engineering' | 'Investment' | 'Product' | 'Life' | 'Strategy';
  context: string;
  goals: string;
  reasoning: string;
  assumptions: Array<{ text: string; confidence: number; importance: 'critical' | 'high' | 'medium' | 'low'; evidence: string }>;
  alternatives: Array<{ title: string; description: string; rejectionReason: string }>;
  risks: Array<{ description: string; mitigation: string; isPreMortem: boolean }>;
  predictions: Array<{ text: string; confidence: number; expectedDate: string; expectedOutcome: string }>;
  followUpQuestions: string[];
}

export interface PastSelfAnswer {
  answer: string;
  epistemicType: 'RECORDED' | 'AI_INTERPRETATION' | 'UNKNOWN';
  sources: Array<{ label: string; quote: string }>;
  aiInterpretation?: string;
  unknownNotice?: string;
}

export interface AIProvider {
  extractDecision(rawText: string): Promise<ExtractedDecisionData>;
  generatePremortem(title: string, context: string, category: string): Promise<Array<{ description: string; mitigation: string }>>;
  answerPastSelf(
    decisionSnapshot: {
      id: string;
      number: number;
      title: string;
      category: string;
      context: string;
      goals: string;
      reasoning: string;
      lockedAt?: string;
      createdAt: string;
      assumptions: Array<{ text: string; confidence: number; importance: string; evidence?: string }>;
      alternatives: Array<{ title: string; description?: string; rejectionReason: string }>;
      risks: Array<{ description: string; mitigation?: string }>;
      predictions: Array<{ text: string; confidence: number; expectedDate: string; expectedOutcome: string; actualOutcome?: string }>;
      outcomes?: Array<{ actualResult: string; lessons: string; unexpectedEvents?: string }>;
    },
    question: string,
    history?: Array<{ role: string; content: string }>
  ): Promise<PastSelfAnswer>;
  generateInsights(decisions: Array<any>): Promise<Array<{ id: string; category: string; observation: string; frequency: string; implication: string; evidenceDecisionIds: string[] }>>;
}
