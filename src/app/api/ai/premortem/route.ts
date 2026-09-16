import { NextResponse } from 'next/server';
import { ai } from '@/lib/ai';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { title, context, category } = body;

    if (!title) {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 });
    }

    const risks = await ai.generatePremortem(title, context || '', category || 'Career');
    return NextResponse.json({ risks });
  } catch (error) {
    console.error('AI premortem error:', error);
    return NextResponse.json({ error: 'Failed to generate pre-mortem risks' }, { status: 500 });
  }
}
