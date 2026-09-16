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

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const awaitingReviews = decisions.filter((d) => {
      if (d.status === 'reviewed') return false;
      const revDate = new Date(d.reviewDate);
      revDate.setHours(0, 0, 0, 0);
      const diffDays = Math.ceil((revDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      return diffDays <= 30;
    });

    const overdueReviews = awaitingReviews.filter((d) => {
      const revDate = new Date(d.reviewDate);
      revDate.setHours(0, 0, 0, 0);
      return revDate.getTime() < today.getTime();
    });

    const upcomingReviews = awaitingReviews.filter((d) => {
      const revDate = new Date(d.reviewDate);
      revDate.setHours(0, 0, 0, 0);
      return revDate.getTime() >= today.getTime();
    });

    const calibration = calculateCalibration(decisions);

    return NextResponse.json({
      stats: {
        total: decisions.length,
        active: decisions.filter((d) => d.status === 'locked').length,
        reviewed: decisions.filter((d) => d.status === 'reviewed').length,
        draft: decisions.filter((d) => d.status === 'draft').length,
        awaitingCount: awaitingReviews.length,
        overdueCount: overdueReviews.length,
      },
      upcomingReviews,
      overdueReviews,
      calibration,
      recentDecisions: decisions.slice(0, 5),
    });
  } catch (error) {
    console.error('Dashboard API error:', error);
    return NextResponse.json({ error: 'Failed to retrieve dashboard metrics' }, { status: 500 });
  }
}
