import { NextResponse } from 'next/server';

// Disable redemption of previously issued demo reset tokens as well.
export async function POST() {
  return NextResponse.json(
    { error: 'Password recovery is not configured. Contact your instance administrator.' },
    { status: 503, headers: { 'Cache-Control': 'no-store' } }
  );
}
