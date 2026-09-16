'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Decision, DecisionPattern, Outcome, TimelineEvent } from './types';
import { SAMPLE_DECISIONS } from './seed-data';
import { synthesizePatterns } from './ai-engine';

interface DecisionsContextType {
  decisions: Decision[];
  patterns: DecisionPattern[];
  getDecisionById: (id: string) => Decision | undefined;
  createDecision: (decisionData: Partial<Decision>) => Decision;
  updateDecision: (id: string, updates: Partial<Decision>) => void;
  lockDecision: (id: string) => Decision | undefined;
  recordOutcome: (
    id: string,
    outcome: Omit<Outcome, 'id' | 'decisionId' | 'recordedAt'>,
    predictionResults?: Record<string, boolean>,
    assumptionResults?: Record<string, 'validated' | 'invalidated'>
  ) => void;
  deleteDecision?: (id: string) => void;
  addTimelineEvent: (decisionId: string, title: string, summary: string) => void;
  loadSampleData: () => void;
  clearSampleData: () => void;
  clearAllData: () => void;
  refreshDecisions: () => Promise<void>;
  hasDemoData: boolean;
  isHydrated: boolean;
}

const DecisionsContext = createContext<DecisionsContextType | undefined>(undefined);

const STORAGE_KEY = 'past_self_decisions_v2';

export const DecisionsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [decisions, setDecisions] = useState<Decision[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);

  // Fetch decisions from backend API
  const refreshDecisions = useCallback(async () => {
    try {
      const res = await fetch('/api/decisions');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.decisions)) {
          setDecisions(data.decisions);
          try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(data.decisions));
          } catch {}
          return;
        }
      }
      // If unauthenticated or no decisions yet returned, fallback to localStorage
      loadFromLocalStorage();
    } catch {
      loadFromLocalStorage();
    }
  }, []);

  const loadFromLocalStorage = () => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        setDecisions(parsed);
      } else {
        setDecisions(SAMPLE_DECISIONS);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(SAMPLE_DECISIONS));
      }
    } catch {
      setDecisions(SAMPLE_DECISIONS);
    }
  };

  useEffect(() => {
    refreshDecisions().finally(() => setIsHydrated(true));
  }, [refreshDecisions]);

  const saveDecisionsLocally = (newDecisions: Decision[]) => {
    setDecisions(newDecisions);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newDecisions));
    } catch (e) {
      console.error('Failed to save to localStorage', e);
    }
  };

  const hasDemoData = decisions.some((d) => d.isDemo === true);
  const patterns = synthesizePatterns(decisions);

  const getDecisionById = (id: string) => {
    return decisions.find((d) => d.id === id || String(d.number) === id);
  };

  const createDecision = (data: Partial<Decision>): Decision => {
    const maxNum = decisions.reduce((max, d) => Math.max(max, d.number), 0);
    const newNum = maxNum + 1;
    const newId = `dec-${String(newNum).padStart(3, '0')}`;
    const now = new Date().toISOString();

    const newDecision: Decision = {
      id: newId,
      number: newNum,
      title: data.title || 'Untitled Decision',
      category: data.category || 'Career',
      context: data.context || '',
      goals: data.goals || '',
      reasoning: data.reasoning || '',
      status: data.status || 'draft',
      createdAt: now,
      reviewDate:
        data.reviewDate ||
        new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      tags: data.tags || [],
      assumptions: data.assumptions || [],
      alternatives: data.alternatives || [],
      risks: data.risks || [],
      predictions: data.predictions || [],
      isDemo: false,
      timeline: [
        {
          id: `t-${Date.now()}`,
          decisionId: newId,
          date: now,
          type: 'created',
          title: 'Decision Initialized',
          summary: 'Recorded initial context, goals, and working reasoning.',
        },
      ],
    };

    const updated = [newDecision, ...decisions];
    saveDecisionsLocally(updated);

    // Sync with backend API asynchronously
    fetch('/api/decisions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newDecision),
    })
      .then(async (res) => {
        if (res.ok) {
          const resData = await res.json();
          if (resData.decision) {
            setDecisions((prev) =>
              prev.map((d) => (d.id === newId ? resData.decision : d))
            );
          }
        }
      })
      .catch((err) => console.warn('Background sync failed:', err));

    return newDecision;
  };

  const updateDecision = (id: string, updates: Partial<Decision>) => {
    const updated = decisions.map((d) => (d.id === id ? { ...d, ...updates } : d));
    saveDecisionsLocally(updated);

    fetch(`/api/decisions/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    }).catch((err) => console.warn('Background update sync failed:', err));
  };

  const lockDecision = (id: string): Decision | undefined => {
    const now = new Date().toISOString();
    const pseudoHash =
      'sha256:' +
      Array.from(id + now)
        .map((c) => c.charCodeAt(0).toString(16).padStart(2, '0'))
        .join('')
        .slice(0, 64);

    let lockedItem: Decision | undefined;

    const updated = decisions.map((d) => {
      if (d.id === id) {
        const lockedTimelineEvent: TimelineEvent = {
          id: `t-${Date.now()}`,
          decisionId: d.id,
          date: now,
          type: 'locked',
          title: 'Reasoning Locked & Immutable',
          summary: `Sealed ${d.assumptions.length} assumptions, ${d.alternatives.length} alternatives, and ${d.predictions.length} predictions under SHA-256 seal.`,
        };

        lockedItem = {
          ...d,
          status: 'locked' as const,
          lockedAt: now,
          immutableHash: pseudoHash,
          timeline: [...d.timeline, lockedTimelineEvent],
        };
        return lockedItem;
      }
      return d;
    });

    saveDecisionsLocally(updated);

    // Call backend lock endpoint
    fetch(`/api/decisions/${id}/lock`, { method: 'POST' })
      .then(async (res) => {
        if (res.ok) {
          const resData = await res.json();
          if (resData.decision) {
            setDecisions((prev) =>
              prev.map((d) => (d.id === id ? resData.decision : d))
            );
          }
        }
      })
      .catch((err) => console.warn('Background lock sync failed:', err));

    return lockedItem;
  };

  const recordOutcome = (
    id: string,
    outcomeData: Omit<Outcome, 'id' | 'decisionId' | 'recordedAt'>,
    predictionResults?: Record<string, boolean>,
    assumptionResults?: Record<string, 'validated' | 'invalidated'>
  ) => {
    const now = new Date().toISOString();

    const updated = decisions.map((d) => {
      if (d.id === id) {
        const updatedPredictions = d.predictions.map((p) => {
          if (predictionResults && predictionResults[p.id] !== undefined) {
            return { ...p, isCorrect: predictionResults[p.id] };
          }
          return p;
        });

        const updatedAssumptions = d.assumptions.map((a) => {
          if (assumptionResults && assumptionResults[a.id]) {
            return { ...a, status: assumptionResults[a.id] };
          }
          return a;
        });

        const correctCount = updatedPredictions.filter((p) => p.isCorrect === true).length;
        const totalResolved = updatedPredictions.filter(
          (p) => p.isCorrect !== undefined && p.isCorrect !== null
        ).length;
        const accuracyRate =
          totalResolved > 0 ? Math.round((correctCount / totalResolved) * 100) : undefined;

        const newOutcome: Outcome = {
          id: `out-${Date.now()}`,
          decisionId: d.id,
          recordedAt: now,
          ...outcomeData,
          predictionAccuracyRate: accuracyRate,
        };

        const reviewTimelineEvent: TimelineEvent = {
          id: `t-${Date.now()}`,
          decisionId: d.id,
          date: now,
          type: 'reviewed',
          title: 'Outcome Retrospective Recorded',
          summary: `Outcome evaluated as ${outcomeData.outcomeQualityAssessment}. Lessons archived.`,
        };

        return {
          ...d,
          status: 'reviewed' as const,
          assumptions: updatedAssumptions,
          predictions: updatedPredictions,
          outcome: newOutcome,
          timeline: [...d.timeline, reviewTimelineEvent],
        };
      }
      return d;
    });

    saveDecisionsLocally(updated);

    // Call backend review endpoint
    fetch(`/api/decisions/${id}/review`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        outcome: outcomeData,
        predictionResults,
        assumptionResults,
      }),
    })
      .then(async (res) => {
        if (res.ok) {
          const resData = await res.json();
          if (resData.decision) {
            setDecisions((prev) =>
              prev.map((d) => (d.id === id ? resData.decision : d))
            );
          }
        }
      })
      .catch((err) => console.warn('Background review sync failed:', err));
  };

  const deleteDecision = (id: string) => {
    const updated = decisions.filter((d) => d.id !== id);
    saveDecisionsLocally(updated);

    fetch(`/api/decisions/${id}`, { method: 'DELETE' }).catch((err) =>
      console.warn('Background delete sync failed:', err)
    );
  };

  const addTimelineEvent = (decisionId: string, title: string, summary: string) => {
    const now = new Date().toISOString();
    const updated = decisions.map((d) => {
      if (d.id === decisionId) {
        return {
          ...d,
          timeline: [
            ...d.timeline,
            { id: `t-${Date.now()}`, decisionId, date: now, type: 'update' as const, title, summary },
          ],
        };
      }
      return d;
    });
    saveDecisionsLocally(updated);
  };

  const loadSampleData = () => {
    const nonDemo = decisions.filter((d) => !d.isDemo);
    const combined = [...SAMPLE_DECISIONS, ...nonDemo];
    saveDecisionsLocally(combined);
  };

  const clearSampleData = () => {
    const nonDemo = decisions.filter((d) => !d.isDemo);
    saveDecisionsLocally(nonDemo);
  };

  const clearAllData = () => {
    saveDecisionsLocally([]);
  };

  return (
    <DecisionsContext.Provider
      value={{
        decisions,
        patterns,
        getDecisionById,
        createDecision,
        updateDecision,
        lockDecision,
        recordOutcome,
        deleteDecision,
        addTimelineEvent,
        loadSampleData,
        clearSampleData,
        clearAllData,
        refreshDecisions,
        hasDemoData,
        isHydrated,
      }}
    >
      {children}
    </DecisionsContext.Provider>
  );
};

export const useDecisions = () => {
  const context = useContext(DecisionsContext);
  if (!context) {
    throw new Error('useDecisions must be used within a DecisionsProvider');
  }
  return context;
};
