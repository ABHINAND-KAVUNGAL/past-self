import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/session';
import { getDecisionByIdForUser } from '@/lib/db/mapper';
import { randomUUID } from 'node:crypto';
import { queryAll, execute, transaction } from '@/lib/db';
import { ai } from '@/lib/ai';

interface RouteContext {
  params: { id: string };
}

export async function GET(req: Request, context: RouteContext) {
  try {
    const user = getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 });
    }

    const decision = getDecisionByIdForUser(context.params.id, user.id);
    if (!decision) {
      return NextResponse.json({ error: 'Decision not found' }, { status: 404 });
    }

    const rows = queryAll(
      `SELECT id, role, content, epistemic_type, sources_json, created_at
       FROM journal_messages
       WHERE decision_id = ? AND user_id = ?
       ORDER BY created_at ASC`,
      [decision.id, user.id]
    );

    const messages = rows.map((r) => {
      let sources = [];
      try {
        sources = JSON.parse(r.sources_json || '[]');
      } catch {
        sources = [];
      }
      return {
        id: r.id,
        role: r.role === 'USER' ? 'user' : 'past-self',
        content: r.content,
        timestamp: r.created_at,
        epistemicType: r.epistemic_type,
        recordedQuotes: sources.map((s: string | {label:string;quote:string}) => typeof s === 'string' ? {label:'Recorded Conviction',quote:s} : s),
      };
    });

    return NextResponse.json({ messages });
  } catch (error) {
    console.error('Error fetching journal messages:', error);
    return NextResponse.json({ error: 'Failed to fetch conversation' }, { status: 500 });
  }
}

export async function POST(req: Request, context: RouteContext) {
  try {
    const user = getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 });
    }

    const decision = getDecisionByIdForUser(context.params.id, user.id);
    if (!decision) {
      return NextResponse.json({ error: 'Decision not found' }, { status: 404 });
    }

    const body = await req.json();
    const { question } = body;

    if (!question || typeof question !== 'string' || !question.trim() || question.length > 4000) {
      return NextResponse.json({ error: 'Question is required' }, { status: 400 });
    }

    // Load past history for context
    const historyRows = queryAll(
      `SELECT role, content FROM journal_messages
       WHERE decision_id = ? AND user_id = ?
       ORDER BY created_at ASC`,
      [decision.id, user.id]
    );

    const chatHistory = historyRows.map((r) => ({
      role: (r.role === 'USER' ? 'user' : 'assistant') as 'user' | 'assistant',
      content: r.content,
    }));

    // Generate grounded answer
    const result = await ai.answerPastSelf(decision, question.trim(), chatHistory);

    const now = new Date().toISOString();
    const userMsgId = randomUUID();
    const assistantMsgId = randomUUID();

    transaction(() => {
    // Save user message
    execute(
      `INSERT INTO journal_messages (id, user_id, decision_id, role, content, epistemic_type, sources_json, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [userMsgId, user.id, decision.id, 'USER', question.trim(), 'RECORDED', '[]', now]
    );

    // Save assistant message
    execute(
      `INSERT INTO journal_messages (id, user_id, decision_id, role, content, epistemic_type, sources_json, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        assistantMsgId,
        user.id,
        decision.id,
        'ASSISTANT',
        result.answer,
        result.epistemicType,
        JSON.stringify(result.sources || []),
        now,
      ]
    );

    });
    return NextResponse.json({
      answer: result.answer,
      epistemicType: result.epistemicType,
      sources: result.sources,
      recordedQuotes: (result.sources || []).map((s) => typeof s === 'string' ? {label:'Recorded Conviction',quote:s} : s),
      id: assistantMsgId,
      timestamp: now,
    });
  } catch (error) {
    console.error('Past self interrogation error:', error);
    return NextResponse.json({ error: 'Failed to interrogate past self' }, { status: 500 });
  }
}
