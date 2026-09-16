import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/session';
import { getDecisionsForUser } from '@/lib/db/mapper';

export async function GET(req: Request) {
  try {
    const user = getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const q = (searchParams.get('q') || '').toLowerCase().trim();

    const decisions = getDecisionsForUser(user.id);
    if (!q) {
      return NextResponse.json({ results: decisions });
    }

    const filtered = decisions.filter((d) => {
      const matchTitle = d.title.toLowerCase().includes(q);
      const matchContext = d.context.toLowerCase().includes(q);
      const matchReason = d.reasoning.toLowerCase().includes(q);
      const matchCategory = d.category.toLowerCase().includes(q);
      const matchTags = d.tags.some((t) => t.toLowerCase().includes(q));
      const matchAssumptions = d.assumptions.some((a) => a.statement.toLowerCase().includes(q));
      const matchAlternatives = d.alternatives.some(
        (alt) => alt.title.toLowerCase().includes(q) || alt.rejectionReason.toLowerCase().includes(q)
      );
      const matchPredictions = d.predictions.some((p) => p.statement.toLowerCase().includes(q));

      return (
        matchTitle ||
        matchContext ||
        matchReason ||
        matchCategory ||
        matchTags ||
        matchAssumptions ||
        matchAlternatives ||
        matchPredictions
      );
    });

    return NextResponse.json({ results: filtered });
  } catch (error) {
    console.error('Search API error:', error);
    return NextResponse.json({ error: 'Search failed' }, { status: 500 });
  }
}
