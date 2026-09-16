import { Decision, DecisionPattern } from './types';

/**
 * Isolated Sample Records for Exploration / Demo Mode
 * All records are explicitly flagged with `isDemo: true` to prevent any confusion with real user history.
 */
export const SAMPLE_DECISIONS: Decision[] = [
  {
    id: 'demo-001',
    number: 1,
    title: 'Leaving Senior Engineering Role to Join Frontier AI Lab',
    category: 'Career',
    context: 'Senior infrastructure engineer with stable compensation considering joining an early-stage research lab focused on agentic runtime execution.',
    goals: 'Maximize long-term knowledge compounding in agent architectures and participate in early equity upside.',
    reasoning: 'The opportunity cost of remaining in large-tech infrastructure during a platform shift exceeds the downside risk of an early-stage failure.',
    status: 'reviewed',
    createdAt: '2024-03-12T09:30:00.000Z',
    lockedAt: '2024-03-12T10:15:00.000Z',
    reviewDate: '2025-03-12',
    immutableHash: 'sha256:7f92a1c0d481b9e8432ef100a9438914b1e532a240d6c8f90248e35f99231aa4',
    tags: ['career', 'startup', 'engineering'],
    isDemo: true,
    assumptions: [
      {
        id: 'asm-101',
        decisionId: 'demo-001',
        statement: 'The founding team has sufficient runway (>24 months) and deep technical capabilities.',
        confidencePct: 85,
        importance: 'critical',
        evidence: 'Reviewed capitalization table and core research preprints.',
        status: 'validated',
        reviewNotes: 'Runway was preserved and team delivered early prototypes ahead of schedule.'
      },
      {
        id: 'asm-102',
        decisionId: 'demo-001',
        statement: 'Market demand for agentic execution pipelines will sustain enterprise willingness to pay within 12 months.',
        confidencePct: 70,
        importance: 'high',
        evidence: 'Letters of intent from 14 pilot partners.',
        status: 'validated',
        reviewNotes: 'Conversion to paid production contracts completed within 8 months.'
      }
    ],
    alternatives: [
      {
        id: 'alt-101',
        decisionId: 'demo-001',
        title: 'Remain in current role and request internal transfer to AI team',
        description: 'Internal transfer offers low risk but slower iteration cycles.',
        rejectionReason: 'Legacy compliance requirements and slow review cycles would reduce learning velocity by 4x.'
      }
    ],
    risks: [
      {
        id: 'rsk-101',
        decisionId: 'demo-001',
        scenario: 'Foundational model providers release turnkey developer tooling that commoditizes our wrapper layer.',
        mitigation: 'Build private codebase sandbox execution and formal verification benchmarks that frontier models do not offer natively.',
        isPreMortemOrigin: true,
        materialized: false
      }
    ],
    predictions: [
      {
        id: 'prd-101',
        decisionId: 'demo-001',
        statement: 'Startup reaches >$1.5M ARR within 12 months of launch.',
        confidencePct: 65,
        expectedDate: '2025-03-01',
        expectedOutcome: 'Paying ARR > $1.5M across enterprise accounts.',
        actualOutcome: 'Reached $2.1M ARR within 11 months.',
        isCorrect: true
      },
      {
        id: 'prd-102',
        decisionId: 'demo-001',
        statement: 'Release an open-source evaluation benchmark that achieves >2,000 GitHub stars within 9 months.',
        confidencePct: 80,
        expectedDate: '2024-12-01',
        expectedOutcome: '>2,000 GitHub stars and academic citations.',
        actualOutcome: 'Benchmark reached 3,400 stars and was adopted by multiple research groups.',
        isCorrect: true
      }
    ],
    outcome: {
      id: 'out-101',
      decisionId: 'demo-001',
      recordedAt: '2025-03-12T14:20:00.000Z',
      actualOutcome: 'Joined startup, helped scale technical team from 3 to 14, and shipped core runtime.',
      whatHappened: 'Market adoption of autonomous coding workflows accelerated faster than forecasted.',
      unexpectedEvents: 'GPU cluster availability constraints required building custom quantization tooling.',
      lessonsLearned: 'Taking concentrated domain risk during technological shifts produces compounding career leverage far faster than optimizing for incremental corporate stability.',
      decisionQualityReflection: 'The decision reasoning was sound: high upside, manageable downside (18-month savings cushion), and explicit failure mitigation.',
      outcomeQualityAssessment: 'favorable',
      predictionAccuracyRate: 100
    },
    timeline: [
      {
        id: 't-101',
        decisionId: 'demo-001',
        date: '2024-03-12T10:15:00.000Z',
        type: 'locked',
        title: 'Decision Locked',
        summary: 'Recorded baseline convictions, 2 core assumptions, and 2 testable predictions under cryptographic seal.'
      },
      {
        id: 't-102',
        decisionId: 'demo-001',
        date: '2025-03-12T14:20:00.000Z',
        type: 'reviewed',
        title: '1-Year Retrospective Outcome Recorded',
        summary: 'Verified predictions (2/2 correct) and evaluated process quality vs outcome quality.'
      }
    ]
  },
  {
    id: 'demo-002',
    number: 2,
    title: 'Purchasing Urban Property vs 10-Year Index Fund & Renting',
    category: 'Investment',
    context: 'Evaluating whether to deploy liquid savings into urban real estate with mortgage rate at 6.4% or keep liquid in diversified global index funds.',
    goals: 'Establish housing stability, build equity, and lock in long-term living costs.',
    reasoning: 'Even with high interest rates, asset prices were depressed by 18% from peak. Long-term demographic rebound in tech centers seemed probable over a 7-10 year horizon.',
    status: 'reviewed',
    createdAt: '2023-08-20T11:00:00.000Z',
    lockedAt: '2023-08-20T11:45:00.000Z',
    reviewDate: '2025-08-20',
    immutableHash: 'sha256:3a1b490f23057e9140c83a129037df890b39c011eef23a4921b76402ec91039a',
    tags: ['investment', 'real-estate', 'finance'],
    isDemo: true,
    assumptions: [
      {
        id: 'asm-201',
        decisionId: 'demo-002',
        statement: 'Mortgage rates will decline below 5.5% within 24 months, enabling refinancing.',
        confidencePct: 70,
        importance: 'critical',
        evidence: 'Consensus bond market forward yield curves from mid-2023.',
        status: 'invalidated',
        reviewNotes: 'Macro inflation persisted; mortgage rates remained above 6.3%.'
      },
      {
        id: 'asm-202',
        decisionId: 'demo-002',
        statement: 'Building maintenance dues will remain stable without special capital assessments.',
        confidencePct: 60,
        importance: 'high',
        evidence: 'Reserve study indicated 68% funding ratio.',
        status: 'invalidated',
        reviewNotes: 'Unforeseen elevator mechanical overhaul required emergency assessment.'
      }
    ],
    alternatives: [
      {
        id: 'alt-201',
        decisionId: 'demo-002',
        title: 'Continue renting and keep capital liquid in broad equity index funds',
        description: 'Preserve maximum liquidity and avoid real estate transaction friction.',
        rejectionReason: 'Felt personal psychological desire for rootedness and control over living space.'
      }
    ],
    risks: [
      {
        id: 'rsk-201',
        decisionId: 'demo-002',
        scenario: 'Interest rates stay elevated longer, depressing property liquidity.',
        mitigation: 'Commit to holding for minimum 7-10 years to absorb cyclical valuation dips.',
        isPreMortemOrigin: true,
        materialized: true
      }
    ],
    predictions: [
      {
        id: 'prd-201',
        decisionId: 'demo-002',
        statement: 'Fed funds rate will decrease by at least 150 bps by August 2025, enabling refinancing.',
        confidencePct: 65,
        expectedDate: '2025-08-01',
        expectedOutcome: 'Refinanced mortgage rate < 5.4%.',
        actualOutcome: 'Rates only declined ~50 bps; refinancing uneconomic after fees.',
        isCorrect: false
      }
    ],
    outcome: {
      id: 'out-201',
      decisionId: 'demo-002',
      recordedAt: '2025-08-20T16:00:00.000Z',
      actualOutcome: 'Purchased property. Financial performance underperformed equity index funds due to high carrying costs and special assessments.',
      whatHappened: 'Macro interest rate environment stayed elevated. Equity markets returned +38% while property equity was flat.',
      unexpectedEvents: 'Elevator replacement forced an unexpected capital assessment.',
      lessonsLearned: 'Key epistemic distinction: Buying an illiquid asset on the assumption of rapid interest rate cuts is speculative. Downside was capped by keeping payments within base salary, but opportunity cost was high.',
      decisionQualityReflection: 'Process was partially flawed by placing 65-70% confidence on macroeconomic variables outside direct control. Demonstrates the Bad Break principle.',
      outcomeQualityAssessment: 'unfavorable',
      predictionAccuracyRate: 0
    },
    timeline: [
      {
        id: 't-201',
        decisionId: 'demo-002',
        date: '2023-08-20T11:45:00.000Z',
        type: 'locked',
        title: 'Decision Locked',
        summary: 'Recorded purchase reasoning, rate assumptions, and 2-year review date.'
      },
      {
        id: 't-202',
        decisionId: 'demo-002',
        date: '2025-08-20T16:00:00.000Z',
        type: 'reviewed',
        title: '2-Year Retrospective Completed',
        summary: 'Recorded outcome, invalidated rate prediction, and archived lessons on macro risk.'
      }
    ]
  },
  {
    id: 'demo-003',
    number: 3,
    title: 'Migrating Core Distributed Message Bus to Rust & NATS JetStream',
    category: 'Engineering',
    context: 'Agent workflow engine processes 45k events/sec. Tail latencies exceeding 350ms due to garbage collection pauses on legacy JVM message broker.',
    goals: 'Reduce p99 latency to <25ms and cut cluster infrastructure footprint by 60%.',
    reasoning: 'NATS JetStream combined with Rust worker runtimes provides deterministic latency without JVM GC overhead.',
    status: 'locked',
    createdAt: '2026-03-01T14:00:00.000Z',
    lockedAt: '2026-03-01T15:10:00.000Z',
    reviewDate: '2026-09-30',
    immutableHash: 'sha256:e932b14489a42f53b01c38e90a552199b0c24e81990264ba19df1788241512aa',
    tags: ['engineering', 'rust', 'infrastructure'],
    isDemo: true,
    assumptions: [
      {
        id: 'asm-301',
        decisionId: 'demo-003',
        statement: 'NATS JetStream will satisfy deduplication and ordering guarantees without message loss under network partition.',
        confidencePct: 90,
        importance: 'critical',
        evidence: 'Chaos testing on 5-node testbed with 100k msg/sec synthetic load.',
        status: 'untested'
      }
    ],
    alternatives: [
      {
        id: 'alt-301',
        decisionId: 'demo-003',
        title: 'Tune existing JVM garbage collector parameters',
        description: 'Profile and tune existing cluster without rewriting.',
        rejectionReason: 'Leaves complex cluster topology and high monthly cloud compute costs intact.'
      }
    ],
    risks: [
      {
        id: 'rsk-301',
        decisionId: 'demo-003',
        scenario: 'Dual-write migration bug causes silent message drops or out-of-order execution in production.',
        mitigation: 'Implement shadow verification proxy for 30 days that compares output parity before traffic switch.',
        isPreMortemOrigin: true
      }
    ],
    predictions: [
      {
        id: 'prd-301',
        decisionId: 'demo-003',
        statement: 'P99 end-to-end event dispatch latency will drop below 20ms in production.',
        confidencePct: 85,
        expectedDate: '2026-09-30',
        expectedOutcome: 'Metrics consistently <20ms under peak load.'
      }
    ],
    timeline: [
      {
        id: 't-301',
        decisionId: 'demo-003',
        date: '2026-03-01T15:10:00.000Z',
        type: 'locked',
        title: 'Decision Locked',
        summary: 'Architecture plan frozen. Shadow proxy built for parity verification.'
      }
    ]
  }
];

export const INITIAL_DECISIONS = SAMPLE_DECISIONS;
