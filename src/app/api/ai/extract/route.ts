import { NextResponse } from 'next/server';
import { ai } from '@/lib/ai';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { rawText } = body;

    if (!rawText || typeof rawText !== 'string' || !rawText.trim()) {
      return NextResponse.json({ error: 'Text is required' }, { status: 400 });
    }

    const draft = await ai.extractDecision(rawText.trim());
    return NextResponse.json({ draft });
  } catch (error) {
    console.error('AI extract error:', error);
    return NextResponse.json({ error: 'Failed to extract decision structure' }, { status: 500 });
  }
}
