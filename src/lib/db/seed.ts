import { db, queryOne, execute, transaction } from './index';
import { hashPassword } from '../auth/password';

export function seedDemoData() {
  const existingUser = queryOne('SELECT id FROM users WHERE email = ?', ['demo@pastself.io']);
  if (existingUser) {
    console.log('Demo user already seeded.');
    return;
  }

  const userId = 'usr-demo-001';
  const passwordHash = hashPassword('Password123!');
  const now = new Date().toISOString();

  transaction(() => {
    // 1. Create Demo User
    execute(
      `INSERT INTO users (id, name, email, password_hash, avatar, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [userId, 'Alex Chen', 'demo@pastself.io', passwordHash, null, now, now]
    );

    // 2. Decision 1: Career Decision (Reviewed, Favorable)
    const dec1Id = 'dec-seed-001';
    execute(
      `INSERT INTO decisions (id, user_id, number, title, description, context, reasoning, status, category, decision_date, review_date, locked_at, immutable_hash, tags_json, is_demo, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        dec1Id,
        userId,
        1,
        'Leaving Senior Infra Role to Join Frontier AI Lab as Founding Engineer',
        'Career crossroads between corporate security and frontier startup equity.',
        'Senior infrastructure engineer with stable compensation considering an offer from an early-stage research lab focused on agentic runtime execution.',
        'The opportunity cost of remaining in large-tech infrastructure during a platform shift exceeds the downside risk of an early-stage startup failure.',
        'REVIEWED',
        'Career',
        '2024-03-12',
        '2025-03-12',
        '2024-03-12T10:15:00.000Z',
        'sha256:7f92a1c0d481b9e8432ef100a9438914b1e532a240d6c8f90248e35f99231aa4',
        JSON.stringify(['career', 'startup', 'engineering']),
        0,
        '2024-03-12T09:30:00.000Z',
        now
      ]
    );

    // Assumptions for Dec 1
    execute(
      `INSERT INTO assumptions (id, decision_id, text, confidence, importance, evidence, status, review_notes, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ['asm-101', dec1Id, 'The founding team has sufficient runway (>24 months) and deep technical capabilities.', 85, 'critical', 'Reviewed capitalization table and core research preprints.', 'validated', 'Runway was preserved cleanly.', now]
    );
    execute(
      `INSERT INTO assumptions (id, decision_id, text, confidence, importance, evidence, status, review_notes, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ['asm-102', dec1Id, 'Market demand for agentic execution pipelines will sustain enterprise willingness to pay within 12 months.', 70, 'high', 'Letters of intent from 14 pilot partners.', 'validated', 'Converted to paid enterprise tier within 8 months.', now]
    );

    // Alternatives for Dec 1
    execute(
      `INSERT INTO alternatives (id, decision_id, title, description, rejection_reason, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      ['alt-101', dec1Id, 'Remain in corporate role and transfer internally to AI group', 'Safe experimentation within large payments infrastructure.', 'Legacy compliance and slow review cycles would reduce learning velocity by 4x.', now]
    );

    // Risks for Dec 1
    execute(
      `INSERT INTO risks (id, decision_id, description, mitigation, severity, likelihood, is_pre_mortem, materialized, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ['rsk-101', dec1Id, 'Foundational model providers release turnkey developer tooling that commoditizes our wrapper layer.', 'Build private codebase sandbox execution and formal verification benchmarks that frontier models do not offer natively.', 'high', 'medium', 1, 0, now]
    );

    // Predictions for Dec 1
    execute(
      `INSERT INTO predictions (id, decision_id, text, confidence, expected_date, expected_outcome, actual_outcome, was_correct, reviewed_at, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ['prd-101', dec1Id, 'Startup reaches >$1.5M ARR within 12 months of launch.', 65, '2025-03-01', 'Paying ARR > $1.5M across enterprise accounts.', 'Reached $2.1M ARR within 11 months.', 1, '2025-03-12T14:20:00.000Z', now]
    );
    execute(
      `INSERT INTO predictions (id, decision_id, text, confidence, expected_date, expected_outcome, actual_outcome, was_correct, reviewed_at, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ['prd-102', dec1Id, 'Release an open-source evaluation benchmark with >2,000 GitHub stars within 9 months.', 80, '2024-12-01', '>2,000 GitHub stars and academic citations.', 'Benchmark reached 3,400 stars.', 1, '2025-03-12T14:20:00.000Z', now]
    );

    // Outcome for Dec 1
    execute(
      `INSERT INTO outcomes (id, decision_id, description, actual_result, unexpected_events, lessons, decision_quality_reflection, outcome_quality_assessment, prediction_accuracy_rate, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        'out-101',
        dec1Id,
        'Joined startup, helped scale technical team from 3 to 14, and shipped core runtime.',
        'Scaled company ARR to $2.1M and established category footprint.',
        'GPU cluster availability constraints required building custom quantization tooling.',
        'Taking concentrated domain risk during technological shifts produces compounding career leverage far faster than optimizing for incremental corporate stability.',
        'The decision reasoning was sound: high upside, manageable downside (18-month savings cushion), and explicit failure mitigation.',
        'favorable',
        100.0,
        now,
        now
      ]
    );

    // Timeline for Dec 1
    execute(
      `INSERT INTO timeline_events (id, decision_id, type, title, summary, date, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      ['t-101', dec1Id, 'locked', 'Decision Locked', 'Recorded baseline convictions and 2 predictions under cryptographic seal.', '2024-03-12T10:15:00.000Z', now]
    );
    execute(
      `INSERT INTO timeline_events (id, decision_id, type, title, summary, date, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      ['t-102', dec1Id, 'reviewed', '1-Year Retrospective Outcome Recorded', 'Verified predictions (2/2 correct) and evaluated process quality vs outcome.', '2025-03-12T14:20:00.000Z', now]
    );

    // 3. Decision 2: Financial Investment (Reviewed, Unfavorable - Bad Break)
    const dec2Id = 'dec-seed-002';
    execute(
      `INSERT INTO decisions (id, user_id, number, title, description, context, reasoning, status, category, decision_date, review_date, locked_at, immutable_hash, tags_json, is_demo, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        dec2Id,
        userId,
        2,
        'Purchasing Urban Property vs 10-Year Index Fund & Renting',
        'Evaluating housing commitment vs liquid equity index funds.',
        'Evaluating whether to deploy liquid savings into urban real estate with mortgage rate at 6.4% or keep liquid in diversified global index funds.',
        'Even with high interest rates, asset prices were depressed by 18% from peak. Long-term demographic rebound in tech centers seemed probable over a 7-10 year horizon.',
        'REVIEWED',
        'Investment',
        '2023-08-20',
        '2025-08-20',
        '2023-08-20T11:45:00.000Z',
        'sha256:3a1b490f23057e9140c83a129037df890b39c011eef23a4921b76402ec91039a',
        JSON.stringify(['investment', 'real-estate', 'finance']),
        0,
        '2023-08-20T11:00:00.000Z',
        now
      ]
    );

    execute(
      `INSERT INTO assumptions (id, decision_id, text, confidence, importance, evidence, status, review_notes, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ['asm-201', dec2Id, 'Mortgage rates will decline below 5.5% within 24 months, enabling refinancing.', 70, 'critical', 'Consensus bond market forward yield curves from mid-2023.', 'invalidated', 'Macro inflation persisted; mortgage rates remained above 6.3%.', now]
    );

    execute(
      `INSERT INTO predictions (id, decision_id, text, confidence, expected_date, expected_outcome, actual_outcome, was_correct, reviewed_at, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ['prd-201', dec2Id, 'Fed funds rate will decrease by at least 150 bps by August 2025, enabling refinancing.', 65, '2025-08-01', 'Refinanced mortgage rate < 5.4%.', 'Rates only declined ~50 bps; refinancing uneconomic after fees.', 0, '2025-08-20T16:00:00.000Z', now]
    );

    execute(
      `INSERT INTO outcomes (id, decision_id, description, actual_result, unexpected_events, lessons, decision_quality_reflection, outcome_quality_assessment, prediction_accuracy_rate, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        'out-201',
        dec2Id,
        'Purchased property. Financial performance underperformed equity index funds due to high carrying costs and special assessments.',
        'High mortgage interest and elevator special assessment offset appreciation.',
        'Elevator mechanical failure required emergency special assessment.',
        'Crucial epistemic distinction: Buying an illiquid asset on the assumption of rapid interest rate cuts is speculative. Downside was capped by keeping payments within base salary, but opportunity cost was high.',
        'Process was partially flawed by placing 65-70% confidence on macroeconomic variables outside direct control. Demonstrates the Bad Break principle.',
        'unfavorable',
        0.0,
        now,
        now
      ]
    );

    // 4. Decision 3: Engineering Architecture (Locked, Active, Review Approaching)
    const dec3Id = 'dec-seed-003';
    execute(
      `INSERT INTO decisions (id, user_id, number, title, description, context, reasoning, status, category, decision_date, review_date, locked_at, immutable_hash, tags_json, is_demo, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        dec3Id,
        userId,
        3,
        'Migrating Core Distributed Message Bus to Rust & NATS JetStream',
        'Replacing legacy JVM messaging broker with deterministic Rust services.',
        'Agent workflow engine processes 45k events/sec. Tail latencies exceeding 350ms due to garbage collection pauses on legacy JVM message broker.',
        'NATS JetStream combined with Rust worker runtimes provides deterministic latency without JVM GC overhead.',
        'LOCKED',
        'Engineering',
        '2026-03-01',
        '2026-09-30',
        '2026-03-01T15:10:00.000Z',
        'sha256:e932b14489a42f53b01c38e90a552199b0c24e81990264ba19df1788241512aa',
        JSON.stringify(['engineering', 'rust', 'infrastructure']),
        0,
        '2026-03-01T14:00:00.000Z',
        now
      ]
    );

    execute(
      `INSERT INTO assumptions (id, decision_id, text, confidence, importance, evidence, status, review_notes, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ['asm-301', dec3Id, 'NATS JetStream will satisfy deduplication and ordering guarantees without message loss under network partition.', 90, 'critical', 'Chaos testing on 5-node testbed with 100k msg/sec synthetic load.', 'untested', null, now]
    );

    execute(
      `INSERT INTO predictions (id, decision_id, text, confidence, expected_date, expected_outcome, actual_outcome, was_correct, reviewed_at, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ['prd-301', dec3Id, 'P99 end-to-end event dispatch latency will drop below 20ms in production.', 85, '2026-09-30', 'Metrics consistently <20ms under peak load.', null, null, null, now]
    );

    execute(
      `INSERT INTO timeline_events (id, decision_id, type, title, summary, date, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      ['t-301', dec3Id, 'locked', 'Decision Locked', 'Architecture plan frozen. Shadow proxy built for parity verification.', '2026-03-01T15:10:00.000Z', now]
    );

    // 5. Decision 4: Angel Investment (Locked, Review Overdue)
    const dec4Id = 'dec-seed-004';
    execute(
      `INSERT INTO decisions (id, user_id, number, title, description, context, reasoning, status, category, decision_date, review_date, locked_at, immutable_hash, tags_json, is_demo, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        dec4Id,
        userId,
        4,
        'Allocating $25,000 Angel Check to Autonomous Robotics Team',
        'Early-stage hardware + software portfolio allocation.',
        'Pre-seed round of autonomous micro-fulfillment robotics startup founded by ex-Boston Dynamics researchers.',
        'Kinematic hardware moats are enduring. Allocation represents <4% of liquid assets.',
        'LOCKED',
        'Investment',
        '2025-09-01',
        '2026-09-01',
        '2025-09-01T16:30:00.000Z',
        'sha256:883bf90315201adcf9884210e588820f12a33c690184b2210c4422e49190c102',
        JSON.stringify(['angel', 'robotics', 'investment']),
        0,
        '2025-09-01T16:00:00.000Z',
        now
      ]
    );

    execute(
      `INSERT INTO predictions (id, decision_id, text, confidence, expected_date, expected_outcome, actual_outcome, was_correct, reviewed_at, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ['prd-401', dec4Id, 'Company will close institutional seed round at >$25M valuation within 12 months.', 40, '2026-09-01', 'Institutional round closed.', null, null, null, now]
    );
  });

  console.log('Database seeded successfully with demo user: demo@pastself.io / Password123!');
}

// Auto-run if executed directly
if (require.main === module) {
  seedDemoData();
}
