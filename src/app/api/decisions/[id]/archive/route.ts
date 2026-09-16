import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/session';
import { archiveDecisionForUser } from '@/lib/db/mapper';

interface RouteContext {
  params: { id: string };
}

export async function POST(req: Request, context: RouteContext) {
  try {
    const user = getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 });
    }

    const archived = archiveDecisionForUser(user.id, context.params.id);
    if (!archived) {
      return NextResponse.json({ error: 'Decision not found' }, { status: 404 });
    }

    return NextResponse.json({ decision: archived });
  } catch (error) {
    console.error('Error archiving decision:', error);
    return NextResponse.json({ error: 'Failed to archive decision' }, { status: 500 });
  }
}
