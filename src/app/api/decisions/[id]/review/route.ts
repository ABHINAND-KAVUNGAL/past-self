import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/session';
import { recordOutcomeForUser } from '@/lib/db/mapper';

interface RouteContext {
  params: { id: string };
}

export async function POST(req: Request, context: RouteContext) {
  try {
    const user = getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 });
    }

    const body = await req.json();
    const { outcome, predictionResults, assumptionResults } = body;

    if (!outcome || !outcome.actualOutcome || !outcome.whatHappened || !outcome.outcomeQualityAssessment) {
      return NextResponse.json({ error: 'Missing required outcome details' }, { status: 400 });
    }

    const updated = recordOutcomeForUser(
      user.id,
      context.params.id,
      outcome,
      predictionResults,
      assumptionResults
    );

    if (!updated) {
      return NextResponse.json({ error: 'Decision not found' }, { status: 404 });
    }

    return NextResponse.json({ decision: updated });
  } catch (error) {
    console.error('Error recording review:', error);
    return NextResponse.json({ error: 'Failed to record review' }, { status: 500 });
  }
}
