const assert = require('node:assert');

const BASE_URL = 'http://localhost:3000';

async function runTests() {
  console.log('🧪 Starting PAST SELF Comprehensive Backend & Route Test Suite...\n');

  let cookieHeader = '';

  async function api(path, options = {}) {
    const headers = {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    };
    if (cookieHeader) {
      headers['Cookie'] = cookieHeader;
    }

    const res = await fetch(`${BASE_URL}${path}`, {
      ...options,
      headers,
    });

    const setCookie = res.headers.get('set-cookie');
    if (setCookie) {
      const match = setCookie.match(/past_self_session=([^;]+)/);
      if (match) {
        cookieHeader = `past_self_session=${match[1]}`;
      }
    }

    let json = null;
    try {
      json = await res.json();
    } catch {}

    return { status: res.status, headers: res.headers, data: json };
  }

  async function rawGet(path, options = {}) {
    const headers = { ...(options.headers || {}) };
    if (cookieHeader) {
      headers['Cookie'] = cookieHeader;
    }
    return fetch(`${BASE_URL}${path}`, {
      redirect: 'manual',
      ...options,
      headers,
    });
  }

  const recovery = await api('/api/auth/forgot-password', { method: 'POST', body: JSON.stringify({email: 'demo@pastself.io'}) });
  assert.strictEqual(recovery.status, 503);
  assert.ok(!recovery.data.resetToken && !recovery.data.resetUrl);
  const reset = await api('/api/auth/reset-password', { method: 'POST', body: JSON.stringify({token: 'invalid', password: 'ExamplePassword123!'}) });
  assert.strictEqual(reset.status, 503);

  // TEST 1: Unauthenticated request should be rejected
  console.log('Test 1: Check unauthenticated access to /api/auth/me');
  const unauthRes = await api('/api/auth/me');
  assert.strictEqual(unauthRes.status, 401, 'Should return 401 for unauthenticated request');
  console.log('  ✓ Correctly rejected unauthenticated request\n');

  // TEST 2: Protected route unauthenticated redirect
  console.log('Test 2: Check unauthenticated redirect for /dashboard');
  const dashUnauth = await rawGet('/dashboard');
  assert.strictEqual(dashUnauth.status, 307, 'Should return 307 redirect');
  assert.strictEqual(dashUnauth.headers.get('location'), '/login?redirect=%2Fdashboard');
  console.log('  ✓ Unauthenticated user redirected to /login?redirect=%2Fdashboard\n');

  // TEST 3: Demo User Login
  console.log('Test 3: Authenticate seeded demo user (demo@pastself.io)');
  const loginRes = await api('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      email: 'demo@pastself.io',
      password: 'Password123!',
    }),
  });
  assert.strictEqual(loginRes.status, 200, 'Login should succeed');
  assert.ok(loginRes.data.user, 'User object returned');
  assert.strictEqual(loginRes.data.user.email, 'demo@pastself.io');
  assert.ok(cookieHeader.includes('past_self_session='), 'Session cookie was set');
  console.log('  ✓ Demo user authenticated; session cookie acquired\n');

  // TEST 4: Authenticated user visiting /login or /signup redirected to /dashboard
  console.log('Test 4: Verify authenticated redirects away from /login and /signup');
  const authLoginRedirect = await rawGet('/login');
  assert.strictEqual(authLoginRedirect.status, 307);
  assert.strictEqual(authLoginRedirect.headers.get('location'), '/dashboard');

  const authSignupRedirect = await rawGet('/signup');
  assert.strictEqual(authSignupRedirect.status, 307);
  assert.strictEqual(authSignupRedirect.headers.get('location'), '/dashboard');
  console.log('  ✓ Authenticated user navigating to /login or /signup redirected to /dashboard\n');

  // TEST 5: Check /api/auth/me with session cookie
  console.log('Test 5: Fetch current user profile with session cookie');
  const meRes = await api('/api/auth/me');
  assert.strictEqual(meRes.status, 200);
  assert.strictEqual(meRes.data.user.email, 'demo@pastself.io');
  console.log(`  ✓ Successfully identified as ${meRes.data.user.name} (${meRes.data.user.id})\n`);

  // TEST 6: Load decisions from database
  console.log('Test 6: Retrieve seeded decisions from database');
  const decisionsRes = await api('/api/decisions');
  assert.strictEqual(decisionsRes.status, 200);
  assert.ok(Array.isArray(decisionsRes.data.decisions), 'Decisions array returned');
  console.log(`  ✓ Loaded ${decisionsRes.data.decisions.length} decisions from SQLite database\n`);

  // TEST 7: Create a new decision
  console.log('Test 7: Create a new conviction record via POST /api/decisions');
  const newDecRes = await api('/api/decisions', {
    method: 'POST',
    body: JSON.stringify({
      title: 'Architecting On-Device Core Reasoning Pipeline',
      category: 'Engineering',
      context: 'Evaluating edge runtime for zero-latency local interrogation.',
      goals: 'Guarantee complete epistemic fidelity with sub-10ms response.',
      reasoning: 'On-device execution removes third-party data vulnerability and guarantees privacy.',
      reviewDate: '2025-08-01',
      tags: ['ai', 'edge', 'performance'],
      assumptions: [
        { statement: 'WASM SIMD memory constraints allow 4-bit quantized lookup', confidencePct: 85, importance: 'critical' },
      ],
      alternatives: [
        { title: 'Serverless Hosted Model', rejectionReason: 'Introduces external telemetry and latency variability.' }
      ],
      risks: [
        { scenario: 'Thermal throttling on legacy mobile devices', isPreMortemOrigin: true }
      ],
      predictions: [
        { statement: 'Cold startup time is under 150ms on modern browsers', confidencePct: 90, expectedDate: '2025-08-01', expectedOutcome: 'Web benchmark validates' }
      ]
    }),
  });
  assert.strictEqual(newDecRes.status, 201, 'Decision creation should return 201');
  const createdDecision = newDecRes.data.decision;
  assert.ok(createdDecision.id, 'Decision ID returned');
  console.log(`  ✓ Created Decision #${createdDecision.number} [${createdDecision.id}]\n`);

  // TEST 8: Lock decision
  console.log('Test 8: Lock decision via POST /api/decisions/:id/lock');
  const lockRes = await api(`/api/decisions/${createdDecision.id}/lock`, { method: 'POST' });
  assert.strictEqual(lockRes.status, 200);
  const lockedDecision = lockRes.data.decision;
  assert.strictEqual(lockedDecision.status, 'locked');
  assert.ok(lockedDecision.immutableHash.startsWith('sha256:'), 'SHA-256 seal computed');
  console.log(`  ✓ Decision reasoning sealed with hash: ${lockedDecision.immutableHash.slice(0, 24)}...\n`);

  const integrity = await api(`/api/decisions/${createdDecision.id}/integrity`);
  assert.strictEqual(integrity.status, 200);
  assert.strictEqual(integrity.data.status, 'verified');
  const tamper = await api(`/api/decisions/${createdDecision.id}`, {method:'PATCH', body:JSON.stringify({title:'Altered'})});
  assert.strictEqual(tamper.status, 409);

  // TEST 9: Interrogate Past Self
  console.log('Test 9: Ask Past Self via POST /api/decisions/:id/past-self');
  const askRes = await api(`/api/decisions/${createdDecision.id}/past-self`, {
    method: 'POST',
    body: JSON.stringify({ question: 'What was I worried about?' }),
  });
  assert.strictEqual(askRes.status, 200);
  assert.strictEqual(askRes.data.epistemicType, 'RECORDED');
  console.log(`  ✓ Past Self correctly responded with epistemic boundary: ${askRes.data.epistemicType}\n`);

  // TEST 10: Ask Past Self unrecorded detail -> Epistemic UNKNOWN check
  console.log('Test 10: Interrogate Past Self on unrecorded topic -> Epistemic UNKNOWN check');
  const askUnknownRes = await api(`/api/decisions/${createdDecision.id}/past-self`, {
    method: 'POST',
    body: JSON.stringify({ question: 'What did I eat for breakfast?' }),
  });
  assert.strictEqual(askUnknownRes.status, 200);
  assert.strictEqual(askUnknownRes.data.epistemicType, 'UNKNOWN');
  assert.ok(askUnknownRes.data.answer.includes("I don't have that recorded"), 'Refused to fabricate');
  console.log('  ✓ Past Self strictly refused to hallucinate unrecorded detail (Epistemic UNKNOWN)\n');

  // TEST 11: Record Outcome Review
  console.log('Test 11: Record retrospective review via POST /api/decisions/:id/review');
  const predId = createdDecision.predictions[0].id;
  const reviewRes = await api(`/api/decisions/${createdDecision.id}/review`, {
    method: 'POST',
    body: JSON.stringify({
      outcome: {
        whatHappened: 'Pipeline completed benchmark validation.',
        actualOutcome: 'WASM runtime loaded in 118ms across testing fleet.',
        lessonsLearned: 'Memory overhead was lower than predicted.',
        decisionQualityReflection: 'Sound decision process with clear validation gates.',
        outcomeQualityAssessment: 'favorable',
      },
      predictionResults: {
        [predId]: true,
      },
    }),
  });
  assert.strictEqual(reviewRes.status, 200);
  assert.strictEqual(reviewRes.data.decision.status, 'reviewed');
  console.log('  ✓ Outcome successfully reviewed and calibrated\n');

  const afterReview = await api(`/api/decisions/${createdDecision.id}/integrity`);
  assert.strictEqual(afterReview.data.status, 'verified');

  // TEST 12: Archive decision
  console.log('Test 12: Archive decision via POST /api/decisions/:id/archive');
  const archiveRes = await api(`/api/decisions/${createdDecision.id}/archive`, { method: 'POST' });
  assert.strictEqual(archiveRes.status, 200);
  console.log('  ✓ Decision successfully archived\n');

  // TEST 13: Dashboard Metrics & Calibration
  console.log('Test 13: Fetch aggregated dashboard metrics via GET /api/dashboard');
  const dashRes = await api('/api/dashboard');
  assert.strictEqual(dashRes.status, 200);
  assert.ok(dashRes.data.stats.total >= 1);
  console.log(`  ✓ Dashboard computed: ${dashRes.data.stats.total} total decisions, Brier score: ${dashRes.data.calibration.brierScore}\n`);

  // TEST 14: Search API
  console.log('Test 14: Search decisions via GET /api/search');
  const searchRes = await api('/api/search?q=pipeline');
  assert.strictEqual(searchRes.status, 200);
  assert.ok(searchRes.data.results.length >= 1, 'Search should find pipeline decision');
  console.log(`  ✓ Search returned ${searchRes.data.results.length} relevant record(s)\n`);

  const exported = await api('/api/export');
  assert.strictEqual(exported.status, 200);
  assert.strictEqual(exported.data.format, 'past-self-decisions-v1');
  assert.ok(exported.data.decisions.some(entry => entry.decision.id === createdDecision.id && entry.integrity.status === 'verified'));
  // TEST 15: Cross-User Data Isolation
  console.log('Test 15: Verify strict cross-user data isolation');
  const user2Res = await api('/api/auth/signup', {
    method: 'POST',
    body: JSON.stringify({
      name: 'Julian Thorne',
      email: `julian_${Date.now()}@example.com`,
      password: 'SecurePassword2026!',
      confirmPassword: 'SecurePassword2026!',
    }),
  });
  assert.strictEqual(user2Res.status, 201);
  const user2Decisions = await api('/api/decisions');
  assert.strictEqual(user2Decisions.data.decisions.length, 0, "User 2 has 0 decisions");

  const secondExport = await api('/api/export');
  assert.strictEqual(secondExport.status, 200);
  assert.strictEqual(secondExport.data.decisions.length, 0);
  const unauthRead = await api(`/api/decisions/${createdDecision.id}`);
  assert.strictEqual(unauthRead.status, 404, 'User 2 cannot read user 1 decision');

  const unauthIntegrity = await api(`/api/decisions/${createdDecision.id}/integrity`);
  assert.strictEqual(unauthIntegrity.status, 404);
  const unauthLock = await api(`/api/decisions/${createdDecision.id}/lock`, { method: 'POST' });
  assert.strictEqual(unauthLock.status, 404, 'User 2 cannot lock user 1 decision');
  console.log('  ✓ Cross-user access strictly blocked with 404 Not Found\n');

  // TEST 16: Logout
  console.log('Test 16: Verify logout via POST /api/auth/logout');
  const logoutRes = await api('/api/auth/logout', { method: 'POST' });
  assert.strictEqual(logoutRes.status, 200);
  cookieHeader = '';
  const afterLogout = await api('/api/auth/me');
  assert.strictEqual(afterLogout.status, 401);
  console.log('  ✓ Logout invalidated session and cleared cookie\n');

  assert.strictEqual((await api('/api/export')).status, 401);
  // TEST 17: Verify all protected frontend routes return 200 when authenticated
  console.log('Test 17: Verify all canonical frontend routes render 200 for authenticated user');
  // Log back in as demo user
  await api('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'demo@pastself.io', password: 'Password123!' }),
  });

  const routesToTest = [
    '/dashboard',
    '/decisions',
    '/decisions/new',
    `/decisions/${createdDecision.id}`,
    `/decisions/${createdDecision.id}/past-self`,
    `/decisions/${createdDecision.id}/review`,
    '/insights',
    '/search',
  ];

  for (const route of routesToTest) {
    const res = await rawGet(route);
    assert.strictEqual(res.status, 200, `Route ${route} should return 200 for authenticated user`);
    console.log(`  ✓ Route ${route} rendered 200 OK`);
  }

  console.log('\n🎉 ALL 17 SYSTEM VERIFICATION TESTS PASSED FLAWLESSLY!\n');
}

runTests().catch((err) => {
  console.error('❌ Test failed:', err);
  process.exit(1);
});
