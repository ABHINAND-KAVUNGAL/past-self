import { NextResponse } from 'next/server';

// Recovery must remain unavailable until a verified out-of-band delivery
// mechanism exists. Never disclose a reset token to an unauthenticated caller.
export async function POST() {
  return NextResponse.json(
    { error: 'Password recovery is not configured. Contact your instance administrator.' },
    { status: 503, headers: { 'Cache-Control': 'no-store' } }
  );
}
