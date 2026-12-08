import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/session';
import { getDecisionByIdForUser } from '@/lib/db/mapper';
import { verifyDecision } from '@/lib/integrity';

export const dynamic = 'force-dynamic';
export async function GET(_req: Request, {params}: {params: {id: string}}) {
  const user = getCurrentUser();
  const headers = {'Cache-Control': 'private, no-store'};
  if (!user) return NextResponse.json({error: 'Unauthenticated'}, {status: 401, headers});
  const decision = getDecisionByIdForUser(params.id, user.id);
  if (!decision) return NextResponse.json({error: 'Decision not found'}, {status: 404, headers});
  return NextResponse.json({decisionId: decision.id, stored: decision.immutableHash ?? null, ...verifyDecision(decision)}, {headers});
}
