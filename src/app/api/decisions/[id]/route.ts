import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/session';
import { getDecisionByIdForUser, deleteDecisionForUser } from '@/lib/db/mapper';
import { execute } from '@/lib/db';

interface RouteContext {
  params: { id: string };
}

export async function GET(req: Request, context: RouteContext) {
  try {
    const user = getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 });
    }

    const decision = getDecisionByIdForUser(context.params.id, user.id);
    if (!decision) {
      return NextResponse.json({ error: 'Decision not found' }, { status: 404 });
    }

    return NextResponse.json({ decision });
  } catch (error) {
    console.error('Error fetching decision:', error);
    return NextResponse.json({ error: 'Failed to retrieve decision' }, { status: 500 });
  }
}

export async function PATCH(req: Request, context: RouteContext) {
  try {
    const user = getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 });
    }

    const existing = getDecisionByIdForUser(context.params.id, user.id);
    if (!existing) {
      return NextResponse.json({ error: 'Decision not found' }, { status: 404 });
    }

    const body = await req.json();
    const now = new Date().toISOString();

    // If locked, prevent changing reasoning/context to preserve integrity
    if (existing.status === 'locked' || existing.status === 'reviewed') {
      if (body.reasoning || body.context) {
        return NextResponse.json(
          { error: 'Cannot modify context or reasoning of a locked decision. Integrity sealed.' },
          { status: 400 }
        );
      }
    }

    const newTitle = body.title ?? existing.title;
    const newContext = body.context ?? existing.context;
    const newReasoning = body.reasoning ?? existing.reasoning;
    const newCategory = body.category ?? existing.category;
    const newReviewDate = body.reviewDate ?? existing.reviewDate;

    execute(
      `UPDATE decisions SET title = ?, context = ?, reasoning = ?, category = ?, review_date = ?, updated_at = ?
       WHERE id = ? AND user_id = ?`,
      [newTitle, newContext, newReasoning, newCategory, newReviewDate, now, existing.id, user.id]
    );

    const updated = getDecisionByIdForUser(existing.id, user.id);
    return NextResponse.json({ decision: updated });
  } catch (error) {
    console.error('Error updating decision:', error);
    return NextResponse.json({ error: 'Failed to update decision' }, { status: 500 });
  }
}

export async function DELETE(req: Request, context: RouteContext) {
  try {
    const user = getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 });
    }

    const deleted = deleteDecisionForUser(user.id, context.params.id);
    if (!deleted) {
      return NextResponse.json({ error: 'Decision not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting decision:', error);
    return NextResponse.json({ error: 'Failed to delete decision' }, { status: 500 });
  }
}
