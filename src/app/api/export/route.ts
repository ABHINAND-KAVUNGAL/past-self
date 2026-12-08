import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/session';
import { getDecisionsForUser } from '@/lib/db/mapper';
import { verifyDecision } from '@/lib/integrity';
export const dynamic = 'force-dynamic';
export async function GET() {
  const user = getCurrentUser();
  const headers = {'Cache-Control':'private, no-store'};
  if (!user) return NextResponse.json({error:'Unauthenticated'},{status:401,headers});
  const decisions = getDecisionsForUser(user.id).map(decision => ({decision, integrity:{stored:decision.immutableHash ?? null,...verifyDecision(decision)}}));
  return NextResponse.json({format:'past-self-decisions-v1',exportedAt:new Date().toISOString(),decisions},{headers:{...headers,'Content-Disposition':'attachment; filename="past-self-decisions.json"'}});
}
