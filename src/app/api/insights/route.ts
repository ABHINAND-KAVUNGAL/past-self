import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/session';
import { getDecisionsForUser } from '@/lib/db/mapper';
import { ai } from '@/lib/ai';

export async function GET() {
  try {
    const user = getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 });
    }

    const decisions = getDecisionsForUser(user.id);
    const patterns = await ai.generateInsights(decisions);

    return NextResponse.json({ patterns });
  } catch (error) {
    console.error('Insights API error:', error);
    return NextResponse.json({ error: 'Failed to generate insights' }, { status: 500 });
  }
}
