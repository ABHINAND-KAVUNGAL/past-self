'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Lock,
  Plus,
  Trash2,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';
import { useDecisions } from '@/lib/store';
import { extractDecisionFromRawText, ExtractedDraft } from '@/lib/ai-engine';
import { Assumption, Alternative, Risk, Prediction, Decision } from '@/lib/types';

export default function NewDecisionPage() {
  const router = useRouter();
  const { decisions, createDecision, lockDecision } = useDecisions();

  // Current Step: 0 = Natural Entry, 1 = Clarifying Questions, 2 = Assumptions, 3 = Alternatives, 4 = Pre-Mortem, 5 = Predictions, 6 = Lock
  const [step, setStep] = useState<number>(0);

  // Raw text input
  const [rawText, setRawText] = useState<string>('I’m considering leaving my corporate engineering job to build an agentic developer tooling startup.');
  const [isExtracting, setIsExtracting] = useState<boolean>(false);

  // Structured draft state
  const nextNumber = decisions.reduce((max, d) => Math.max(max, d.number), 0) + 1;
  const [title, setTitle] = useState<string>('');
  const [category, setCategory] = useState<Decision['category']>('Career');
  const [context, setContext] = useState<string>('');
  const [goals, setGoals] = useState<string>('');
  const [reasoning, setReasoning] = useState<string>('');
  const [reviewDate, setReviewDate] = useState<string>(
    new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  );
  const [tags, setTags] = useState<string[]>([]);

  const [followUpQuestions, setFollowUpQuestions] = useState<string[]>([]);
  const [followUpAnswers, setFollowUpAnswers] = useState<Record<number, string>>({});

  const [assumptions, setAssumptions] = useState<Assumption[]>([]);
  const [alternatives, setAlternatives] = useState<Alternative[]>([]);
  const [risks, setRisks] = useState<Risk[]>([]);
  const [predictions, setPredictions] = useState<Prediction[]>([]);

  // AI Extraction handler
  const handleExtract = async () => {
    if (!rawText.trim()) return;
    setIsExtracting(true);

    try {
      let extracted: ExtractedDraft;
      const res = await fetch('/api/ai/extract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rawText: rawText.trim() }),
      });

      if (res.ok) {
        const data = await res.json();
        extracted = data.draft;
      } else {
        extracted = extractDecisionFromRawText(rawText);
      }

      setTitle(extracted.title);
      setCategory(extracted.category);
      setContext(extracted.context);
      setGoals(extracted.goals);
      setReasoning(extracted.reasoning);
      setFollowUpQuestions(extracted.followUpQuestions || []);
      setTags([extracted.category.toLowerCase()]);

      setAssumptions(
        (extracted.assumptions || []).map((a, i) => ({
          id: `asm-draft-${i}`,
          decisionId: '',
          statement: a.statement,
          confidencePct: a.confidencePct,
          importance: a.importance,
          evidence: a.evidence,
          status: 'untested',
        }))
      );

      setAlternatives(
        (extracted.alternatives || []).map((alt, i) => ({
          id: `alt-draft-${i}`,
          decisionId: '',
          title: alt.title,
          description: alt.description,
          rejectionReason: alt.rejectionReason,
        }))
      );

      setRisks(
        (extracted.risks || []).map((r, i) => ({
          id: `rsk-draft-${i}`,
          decisionId: '',
          scenario: r.scenario,
          mitigation: r.mitigation,
          isPreMortemOrigin: true,
        }))
      );

      setPredictions(
        (extracted.predictions || []).map((p, i) => ({
          id: `prd-draft-${i}`,
          decisionId: '',
          statement: p.statement,
          confidencePct: p.confidencePct,
          expectedDate: p.expectedDate,
          expectedOutcome: p.expectedOutcome,
        }))
      );

      setStep(1);
    } catch {
      const fallback = extractDecisionFromRawText(rawText);
      setTitle(fallback.title);
      setCategory(fallback.category);
      setContext(fallback.context);
      setGoals(fallback.goals);
      setReasoning(fallback.reasoning);
      setFollowUpQuestions(fallback.followUpQuestions || []);
      setTags([fallback.category.toLowerCase()]);

      setAssumptions(
        (fallback.assumptions || []).map((a, i) => ({
          id: `asm-draft-${i}`,
          decisionId: '',
          statement: a.statement,
          confidencePct: a.confidencePct,
          importance: a.importance,
          evidence: a.evidence,
          status: 'untested',
        }))
      );

      setAlternatives(
        (fallback.alternatives || []).map((alt, i) => ({
          id: `alt-draft-${i}`,
          decisionId: '',
          title: alt.title,
          description: alt.description,
          rejectionReason: alt.rejectionReason,
        }))
      );

      setRisks(
        (fallback.risks || []).map((r, i) => ({
          id: `rsk-draft-${i}`,
          decisionId: '',
          scenario: r.scenario,
          mitigation: r.mitigation,
          isPreMortemOrigin: true,
        }))
      );

      setPredictions(
        (fallback.predictions || []).map((p, i) => ({
          id: `prd-draft-${i}`,
          decisionId: '',
          statement: p.statement,
          confidencePct: p.confidencePct,
          expectedDate: p.expectedDate,
          expectedOutcome: p.expectedOutcome,
        }))
      );

      setStep(1);
    } finally {
      setIsExtracting(false);
    }
  };

  // Assumption modifiers
  const addAssumption = () => {
    setAssumptions(prev => [
      ...prev,
      {
        id: `asm-${Date.now()}`,
        decisionId: '',
        statement: 'Core operational assumptions hold true over the evaluation window.',
        confidencePct: 75,
        importance: 'high',
        evidence: 'Direct assessment of risk factors.',
        status: 'untested'
      }
    ]);
  };

  const updateAssumption = (idx: number, updates: Partial<Assumption>) => {
    setAssumptions(prev => prev.map((a, i) => (i === idx ? { ...a, ...updates } : a)));
  };

  const removeAssumption = (idx: number) => {
    setAssumptions(prev => prev.filter((_, i) => i !== idx));
  };

  // Alternative modifiers
  const addAlternative = () => {
    setAlternatives(prev => [
      ...prev,
      {
        id: `alt-${Date.now()}`,
        decisionId: '',
        title: 'Alternative option',
        description: 'Description of considered alternative',
        rejectionReason: 'Reason this alternative was declined'
      }
    ]);
  };

  const updateAlternative = (idx: number, updates: Partial<Alternative>) => {
    setAlternatives(prev => prev.map((a, i) => (i === idx ? { ...a, ...updates } : a)));
  };

  const removeAlternative = (idx: number) => {
    setAlternatives(prev => prev.filter((_, i) => i !== idx));
  };

  // Risk modifiers
  const addRisk = () => {
    setRisks(prev => [
      ...prev,
      {
        id: `rsk-${Date.now()}`,
        decisionId: '',
        scenario: 'Plausible operational failure scenario',
        mitigation: 'Mitigation strategy to limit downside',
        isPreMortemOrigin: true
      }
    ]);
  };

  const updateRisk = (idx: number, updates: Partial<Risk>) => {
    setRisks(prev => prev.map((r, i) => (i === idx ? { ...r, ...updates } : r)));
  };

  const removeRisk = (idx: number) => {
    setRisks(prev => prev.filter((_, i) => i !== idx));
  };

  // Prediction modifiers
  const addPrediction = () => {
    setPredictions(prev => [
      ...prev,
      {
        id: `prd-${Date.now()}`,
        decisionId: '',
        statement: 'Verifiable milestone reached by target date.',
        confidencePct: 70,
        expectedDate: reviewDate,
        expectedOutcome: 'Clear observable confirmation.'
      }
    ]);
  };

  const updatePrediction = (idx: number, updates: Partial<Prediction>) => {
    setPredictions(prev => prev.map((p, i) => (i === idx ? { ...p, ...updates } : p)));
  };

  const removePrediction = (idx: number) => {
    setPredictions(prev => prev.filter((_, i) => i !== idx));
  };

  // Final Lock handler
  const [isLocking, setIsLocking] = useState(false);
  const handleLockDecision = () => {
    setIsLocking(true);

    let enrichedReasoning = reasoning;
    Object.entries(followUpAnswers).forEach(([qIdx, ans]) => {
      if (ans && ans.trim()) {
        const questionText = followUpQuestions[Number(qIdx)];
        enrichedReasoning += `\n\n[Clarification: ${questionText}] -> ${ans.trim()}`;
      }
    });

    const created = createDecision({
      number: nextNumber,
      title: title || 'Untitled Decision',
      category,
      context,
      goals,
      reasoning: enrichedReasoning,
      status: 'draft',
      reviewDate,
      tags,
      assumptions,
      alternatives,
      risks,
      predictions
    });

    const locked = lockDecision(created.id);

    setTimeout(() => {
      setIsLocking(false);
      router.push(`/decisions/${locked?.id || created.id}`);
    }, 400);
  };

  const stepTitles = [
    'Write Naturally',
    'Clarifications',
    'Assumptions',
    'Alternatives',
    'Pre-Mortem',
    'Predictions',
    'Lock Decision'
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-10 animate-fade-in pb-20">
      {/* Stepper Progress */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs font-mono text-neutral-400">
          <button
            onClick={() => (step > 0 ? setStep(s => s - 1) : router.push('/app'))}
            className="flex items-center space-x-1.5 hover:text-neutral-900 dark:hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{step > 0 ? 'Back' : 'Cancel'}</span>
          </button>
          <span>STEP {step + 1} OF {stepTitles.length} · {stepTitles[step].toUpperCase()}</span>
          <span>DECISION #{String(nextNumber).padStart(3, '0')}</span>
        </div>

        <div className="grid grid-cols-7 gap-1.5 w-full">
          {stepTitles.map((_, i) => (
            <div
              key={i}
              className={`h-1 rounded-full transition-all duration-300 ${
                i <= step ? 'bg-neutral-900 dark:bg-white' : 'bg-neutral-200 dark:bg-neutral-800'
              }`}
            />
          ))}
        </div>
      </div>

      {/* STEP 0: NATURAL ENTRY */}
      {step === 0 && (
        <div className="space-y-8 animate-fade-in">
          <div className="space-y-2">
            <span className="text-xs font-mono text-neutral-400 uppercase tracking-wider">Unconstrained Input</span>
            <h2 className="display-title font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
              What decision are you facing?
            </h2>
            <p className="text-sm text-neutral-500 leading-relaxed">
              Write naturally. PAST SELF will parse your reasoning into an epistemic structure: identifying assumptions, alternatives, pre-mortem risks, and predictions.
            </p>
          </div>

          <div className="space-y-4">
            <textarea
              rows={7}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder="Record your thoughts freely..."
              className="w-full p-5 rounded-3xl bg-white dark:bg-[#121214] border border-neutral-200/80 dark:border-neutral-800 text-base text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 focus:outline-none focus:border-neutral-400 shadow-apple-sm resize-none font-serif leading-relaxed"
            />

            <div className="flex flex-wrap gap-2 text-xs">
              <span className="text-neutral-400 font-mono py-1">Examples:</span>
              {[
                'Leaving my current job to join an early-stage startup',
                'Migrating production infrastructure to a new stack',
                'Purchasing real estate vs continuing to rent and invest'
              ].map((sample, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setRawText(sample)}
                  className="px-3 py-1 rounded-full bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors"
                >
                  {sample}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-4 flex justify-end">
            <button
              onClick={handleExtract}
              disabled={isExtracting || !rawText.trim()}
              className="apple-button-primary text-sm py-3 px-7 flex items-center space-x-2"
            >
              <Sparkles className="w-4 h-4 text-neutral-300" />
              <span>{isExtracting ? 'Parsing Epistemic Structure...' : 'Extract Decision Structure'}</span>
            </button>
          </div>
        </div>
      )}

      {/* STEP 1: CLARIFICATIONS */}
      {step === 1 && (
        <div className="space-y-8 animate-fade-in">
          <div className="space-y-2">
            <span className="text-xs font-mono text-neutral-400 uppercase tracking-wider">Targeted Clarification</span>
            <h2 className="display-title font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
              Resolve Initial Blind Spots
            </h2>
            <p className="text-sm text-neutral-500 leading-relaxed">
              Answer concisely to sharpen your historical baseline.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-neutral-100/60 dark:bg-neutral-900/50 border border-neutral-200/60 dark:border-neutral-800 space-y-2 text-xs">
            <label className="font-mono text-neutral-400 uppercase block">Working Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-transparent font-semibold text-base text-neutral-900 dark:text-neutral-100 focus:outline-none border-b border-neutral-300 dark:border-neutral-700 pb-1"
            />
          </div>

          <div className="space-y-6">
            {followUpQuestions.map((q, idx) => (
              <div key={idx} className="space-y-2 pb-5 border-b border-neutral-200/60 dark:border-neutral-800">
                <label className="text-sm font-medium text-neutral-900 dark:text-neutral-100 leading-snug block">
                  {q}
                </label>
                <textarea
                  rows={2}
                  value={followUpAnswers[idx] || ''}
                  onChange={(e) => setFollowUpAnswers({ ...followUpAnswers, [idx]: e.target.value })}
                  placeholder="Record your reasoning on this question..."
                  className="w-full p-3 rounded-xl bg-white dark:bg-[#121214] border border-neutral-200 dark:border-neutral-800 text-xs text-neutral-800 dark:text-neutral-200 focus:outline-none focus:border-neutral-400"
                />
              </div>
            ))}
          </div>

          <div className="pt-4 flex justify-between">
            <button onClick={() => setStep(0)} className="apple-button-secondary text-sm">
              Back
            </button>
            <button onClick={() => setStep(2)} className="apple-button-primary text-sm flex items-center space-x-1.5">
              <span>Review Assumptions</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: ASSUMPTIONS */}
      {step === 2 && (
        <div className="space-y-8 animate-fade-in">
          <div className="space-y-2">
            <span className="text-xs font-mono text-neutral-400 uppercase tracking-wider">Assumption Check</span>
            <h2 className="display-title font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
              What must be true for this to work?
            </h2>
            <p className="text-sm text-neutral-500 leading-relaxed">
              Every decision rests on implicit premises. Accept, edit, or add what conditions must hold true.
            </p>
          </div>

          <div className="space-y-4">
            {assumptions.map((asm, idx) => (
              <div
                key={asm.id}
                className="p-5 rounded-3xl bg-white dark:bg-[#121214] border border-neutral-200/80 dark:border-neutral-800 shadow-apple-sm space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <input
                    type="text"
                    value={asm.statement}
                    onChange={(e) => updateAssumption(idx, { statement: e.target.value })}
                    className="flex-1 bg-transparent font-medium text-sm text-neutral-900 dark:text-neutral-100 focus:outline-none border-b border-dashed border-neutral-200 dark:border-neutral-700 pb-1"
                  />
                  <button
                    onClick={() => removeAssumption(idx)}
                    className="text-neutral-400 hover:text-rose-500 p-1 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs">
                  <div>
                    <label className="text-neutral-400 block mb-1 font-mono">Confidence %</label>
                    <div className="flex items-center space-x-2">
                      <input
                        type="range"
                        min="20"
                        max="100"
                        step="5"
                        value={asm.confidencePct}
                        onChange={(e) => updateAssumption(idx, { confidencePct: Number(e.target.value) })}
                        className="w-full accent-neutral-900 dark:accent-white cursor-pointer"
                      />
                      <span className="font-mono font-semibold w-9 text-right">{asm.confidencePct}%</span>
                    </div>
                  </div>

                  <div>
                    <label className="text-neutral-400 block mb-1 font-mono">Importance</label>
                    <select
                      value={asm.importance}
                      onChange={(e) => updateAssumption(idx, { importance: e.target.value as any })}
                      className="w-full p-1.5 rounded-lg bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 text-xs border border-neutral-200 dark:border-neutral-700 focus:outline-none"
                    >
                      <option value="critical">Critical</option>
                      <option value="high">High</option>
                      <option value="medium">Medium</option>
                      <option value="low">Low</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-neutral-400 block mb-1 font-mono">Evidence / Basis</label>
                    <input
                      type="text"
                      value={asm.evidence}
                      onChange={(e) => updateAssumption(idx, { evidence: e.target.value })}
                      placeholder="Basis for belief..."
                      className="w-full p-1.5 rounded-lg bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 text-xs border border-neutral-200 dark:border-neutral-700 focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            ))}

            <button
              onClick={addAssumption}
              className="w-full py-3 rounded-2xl border border-dashed border-neutral-300 dark:border-neutral-700 text-xs font-mono text-neutral-500 hover:text-neutral-900 dark:hover:text-white flex items-center justify-center space-x-1.5 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Assumption</span>
            </button>
          </div>

          <div className="pt-4 flex justify-between">
            <button onClick={() => setStep(1)} className="apple-button-secondary text-sm">
              Back
            </button>
            <button onClick={() => setStep(3)} className="apple-button-primary text-sm flex items-center space-x-1.5">
              <span>Alternatives Considered</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: ALTERNATIVES */}
      {step === 3 && (
        <div className="space-y-8 animate-fade-in">
          <div className="space-y-2">
            <span className="text-xs font-mono text-neutral-400 uppercase tracking-wider">Opportunity Cost</span>
            <h2 className="display-title font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
              Alternatives Considered
            </h2>
            <p className="text-sm text-neutral-500 leading-relaxed">
              Document rejected pathways and explain specifically why each was declined.
            </p>
          </div>

          <div className="space-y-4">
            {alternatives.map((alt, idx) => (
              <div
                key={alt.id}
                className="p-5 rounded-3xl bg-white dark:bg-[#121214] border border-neutral-200/80 dark:border-neutral-800 shadow-apple-sm space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <input
                    type="text"
                    value={alt.title}
                    onChange={(e) => updateAlternative(idx, { title: e.target.value })}
                    placeholder="Alternative title..."
                    className="flex-1 bg-transparent font-medium text-sm text-neutral-900 dark:text-neutral-100 focus:outline-none border-b border-dashed border-neutral-200 dark:border-neutral-700 pb-1"
                  />
                  <button onClick={() => removeAlternative(idx)} className="text-neutral-400 hover:text-rose-500 p-1">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div>
                  <label className="text-[11px] font-mono text-neutral-400 block mb-1">
                    Why did you reject this alternative?
                  </label>
                  <textarea
                    rows={2}
                    value={alt.rejectionReason}
                    onChange={(e) => updateAlternative(idx, { rejectionReason: e.target.value })}
                    placeholder="Document why this choice was declined..."
                    className="w-full p-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-xs text-neutral-800 dark:text-neutral-200 focus:outline-none"
                  />
                </div>
              </div>
            ))}

            <button
              onClick={addAlternative}
              className="w-full py-3 rounded-2xl border border-dashed border-neutral-300 dark:border-neutral-700 text-xs font-mono text-neutral-500 hover:text-neutral-900 dark:hover:text-white flex items-center justify-center space-x-1.5 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Alternative</span>
            </button>
          </div>

          <div className="pt-4 flex justify-between">
            <button onClick={() => setStep(2)} className="apple-button-secondary text-sm">
              Back
            </button>
            <button onClick={() => setStep(4)} className="apple-button-primary text-sm flex items-center space-x-1.5">
              <span>Pre-Mortem Analysis</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 4: PRE-MORTEM */}
      {step === 4 && (
        <div className="space-y-8 animate-fade-in">
          <div className="space-y-2">
            <span className="text-xs font-mono text-neutral-400 uppercase tracking-wider">Prospective Hindsight</span>
            <h2 className="display-title font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
              Assume this decision failed.
            </h2>
            <p className="text-sm text-neutral-500 leading-relaxed">
              What probably caused it? Scenarios below are simulation hypotheses to stress-test your thinking before locking.
            </p>
          </div>

          <div className="space-y-4">
            {risks.map((risk, idx) => (
              <div
                key={risk.id}
                className="p-5 rounded-3xl bg-white dark:bg-[#121214] border border-neutral-200/80 dark:border-neutral-800 shadow-apple-sm space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 space-y-1">
                    <span className="text-[10px] font-mono text-rose-600 dark:text-rose-400 uppercase font-semibold">
                      Failure Scenario #{idx + 1}
                    </span>
                    <input
                      type="text"
                      value={risk.scenario}
                      onChange={(e) => updateRisk(idx, { scenario: e.target.value })}
                      className="w-full bg-transparent font-medium text-sm text-neutral-900 dark:text-neutral-100 focus:outline-none border-b border-dashed border-neutral-200 dark:border-neutral-700 pb-1"
                    />
                  </div>
                  <button onClick={() => removeRisk(idx)} className="text-neutral-400 hover:text-rose-500 p-1">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div>
                  <label className="text-[11px] font-mono text-neutral-400 block mb-1">
                    Active Mitigation / Downside Cap
                  </label>
                  <input
                    type="text"
                    value={risk.mitigation}
                    onChange={(e) => updateRisk(idx, { mitigation: e.target.value })}
                    placeholder="How will you protect yourself if this scenario occurs?"
                    className="w-full p-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-xs text-neutral-800 dark:text-neutral-200 focus:outline-none"
                  />
                </div>
              </div>
            ))}

            <button
              onClick={addRisk}
              className="w-full py-3 rounded-2xl border border-dashed border-neutral-300 dark:border-neutral-700 text-xs font-mono text-neutral-500 hover:text-neutral-900 dark:hover:text-white flex items-center justify-center space-x-1.5 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Failure Mode</span>
            </button>
          </div>

          <div className="pt-4 flex justify-between">
            <button onClick={() => setStep(3)} className="apple-button-secondary text-sm">
              Back
            </button>
            <button onClick={() => setStep(5)} className="apple-button-primary text-sm flex items-center space-x-1.5">
              <span>Set Predictions</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 5: PREDICTIONS */}
      {step === 5 && (
        <div className="space-y-8 animate-fade-in">
          <div className="space-y-2">
            <span className="text-xs font-mono text-neutral-400 uppercase tracking-wider">Quantified Foresight</span>
            <h2 className="display-title font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
              Make explicit predictions.
            </h2>
            <p className="text-sm text-neutral-500 leading-relaxed">
              Quantify your confidence. This allows PAST SELF to measure your forecasting calibration over time.
            </p>
          </div>

          <div className="space-y-4">
            {predictions.map((prd, idx) => (
              <div
                key={prd.id}
                className="p-5 rounded-3xl bg-white dark:bg-[#121214] border border-neutral-200/80 dark:border-neutral-800 shadow-apple-sm space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <input
                    type="text"
                    value={prd.statement}
                    onChange={(e) => updatePrediction(idx, { statement: e.target.value })}
                    placeholder="Specific testable prediction statement..."
                    className="flex-1 bg-transparent font-medium text-sm text-neutral-900 dark:text-neutral-100 focus:outline-none border-b border-dashed border-neutral-200 dark:border-neutral-700 pb-1"
                  />
                  <button onClick={() => removePrediction(idx)} className="text-neutral-400 hover:text-rose-500 p-1">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1 text-xs">
                  <div>
                    <label className="text-neutral-400 block mb-1 font-mono">Confidence Level</label>
                    <div className="flex items-center space-x-2">
                      <input
                        type="range"
                        min="20"
                        max="100"
                        step="5"
                        value={prd.confidencePct}
                        onChange={(e) => updatePrediction(idx, { confidencePct: Number(e.target.value) })}
                        className="w-full accent-neutral-900 dark:accent-white cursor-pointer"
                      />
                      <span className="font-mono font-semibold w-9 text-right">{prd.confidencePct}%</span>
                    </div>
                  </div>

                  <div>
                    <label className="text-neutral-400 block mb-1 font-mono">Target Date</label>
                    <input
                      type="date"
                      value={prd.expectedDate}
                      onChange={(e) => updatePrediction(idx, { expectedDate: e.target.value })}
                      className="w-full p-1.5 rounded-lg bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 text-xs border border-neutral-200 dark:border-neutral-700 focus:outline-none font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-mono text-neutral-400 block mb-1">
                    Expected Observable Result
                  </label>
                  <input
                    type="text"
                    value={prd.expectedOutcome}
                    onChange={(e) => updatePrediction(idx, { expectedOutcome: e.target.value })}
                    placeholder="Specific evidence confirming this prediction..."
                    className="w-full p-2 rounded-xl bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-xs text-neutral-800 dark:text-neutral-200 focus:outline-none"
                  />
                </div>
              </div>
            ))}

            <button
              onClick={addPrediction}
              className="w-full py-3 rounded-2xl border border-dashed border-neutral-300 dark:border-neutral-700 text-xs font-mono text-neutral-500 hover:text-neutral-900 dark:hover:text-white flex items-center justify-center space-x-1.5 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Prediction</span>
            </button>
          </div>

          <div className="pt-4 flex justify-between">
            <button onClick={() => setStep(4)} className="apple-button-secondary text-sm">
              Back
            </button>
            <button onClick={() => setStep(6)} className="apple-button-primary text-sm flex items-center space-x-1.5">
              <span>Review &amp; Lock</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 6: DECISION LOCK */}
      {step === 6 && (
        <div className="space-y-8 animate-fade-in">
          <div className="text-center space-y-2 pb-2">
            <span className="text-xs font-mono text-neutral-400 uppercase tracking-widest">
              FINAL SEALING PROTOCOL
            </span>
            <div className="text-3xl sm:text-5xl font-mono font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
              DECISION #{String(nextNumber).padStart(3, '0')}
            </div>
            <p className="text-sm text-neutral-500 max-w-md mx-auto">
              Review your complete reasoning below. Once locked, this baseline becomes immutable to preserve your exact state of mind.
            </p>
          </div>

          <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#121214] border border-neutral-200/80 dark:border-neutral-800 shadow-apple-md space-y-6">
            <div>
              <div className="text-xs font-mono text-neutral-400 uppercase">TITLE</div>
              <h3 className="text-xl font-semibold text-neutral-900 dark:text-neutral-100 mt-1">
                {title}
              </h3>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs font-mono pt-2 border-t border-neutral-100 dark:border-neutral-800">
              <div>
                <span className="text-neutral-400 block">CATEGORY</span>
                <span className="text-neutral-800 dark:text-neutral-200 font-medium">{category}</span>
              </div>
              <div>
                <span className="text-neutral-400 block">SCHEDULED REVIEW</span>
                <span className="text-neutral-800 dark:text-neutral-200 font-medium">{reviewDate}</span>
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-neutral-100 dark:border-neutral-800">
              <span className="text-xs font-mono text-neutral-400 uppercase">RECORDED REASONING</span>
              <p className="text-sm font-serif italic text-neutral-700 dark:text-neutral-300 leading-relaxed bg-neutral-50 dark:bg-neutral-900/50 p-4 rounded-2xl border border-neutral-200/60 dark:border-neutral-800">
                &ldquo;{reasoning}&rdquo;
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-neutral-100 dark:border-neutral-800 text-xs font-mono text-neutral-500 text-center">
              <div>
                <span className="font-semibold text-neutral-900 dark:text-white block text-sm">{assumptions.length}</span> Assumptions
              </div>
              <div>
                <span className="font-semibold text-neutral-900 dark:text-white block text-sm">{alternatives.length}</span> Rejected
              </div>
              <div>
                <span className="font-semibold text-neutral-900 dark:text-white block text-sm">{predictions.length}</span> Predictions
              </div>
            </div>
          </div>

          <div className="pt-4 space-y-3 text-center">
            <button
              onClick={handleLockDecision}
              disabled={isLocking}
              className="w-full sm:w-auto min-w-[280px] apple-button-primary !text-base !py-4 !px-10 flex items-center justify-center space-x-2 mx-auto shadow-apple-md"
            >
              <Lock className="w-5 h-5 text-neutral-400" />
              <span>{isLocking ? 'Sealing Cryptographic Record...' : 'LOCK DECISION'}</span>
            </button>

            <p className="text-xs text-neutral-400 font-mono">
              Your reasoning has been recorded. Once locked, this baseline cannot be revised.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
