import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/session';
import { getDecisionsForUser } from '@/lib/db/mapper';
import { calculateCalibration } from '@/lib/ai-engine';

export async function GET() {
  try {
    const user = getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 });
    }

    const decisions = getDecisionsForUser(user.id);
    const calibration = calculateCalibration(decisions);

    return NextResponse.json({ calibration });
  } catch (error) {
    console.error('Calibration API error:', error);
    return NextResponse.json({ error: 'Failed to calculate calibration' }, { status: 500 });
  }
}
