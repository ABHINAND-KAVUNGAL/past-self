import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/session';
import { getDecisionsForUser, createDecisionForUser } from '@/lib/db/mapper';

export async function GET() {
  try {
    const user = getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 });
    }

    const decisions = getDecisionsForUser(user.id);
    return NextResponse.json({ decisions });
  } catch (error) {
    console.error('Failed to get decisions:', error);
    return NextResponse.json({ error: 'Failed to retrieve decisions' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 });
    }

    const body = await req.json();
    if (!body.title) {
      return NextResponse.json({ error: 'Decision title is required' }, { status: 400 });
    }

    const created = createDecisionForUser(user.id, body);
    return NextResponse.json({ decision: created }, { status: 201 });
  } catch (error) {
    console.error('Failed to create decision:', error);
    return NextResponse.json({ error: 'Failed to create decision' }, { status: 500 });
  }
}
