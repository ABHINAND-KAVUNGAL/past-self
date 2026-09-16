import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/session';
import { lockDecisionForUser } from '@/lib/db/mapper';

interface RouteContext {
  params: { id: string };
}

export async function POST(req: Request, context: RouteContext) {
  try {
    const user = getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 });
    }

    const locked = lockDecisionForUser(user.id, context.params.id);
    if (!locked) {
      return NextResponse.json({ error: 'Decision not found' }, { status: 404 });
    }

    return NextResponse.json({ decision: locked });
  } catch (error) {
    console.error('Error locking decision:', error);
    return NextResponse.json({ error: 'Failed to lock decision' }, { status: 500 });
  }
}
