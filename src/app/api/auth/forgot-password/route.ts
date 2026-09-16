import { NextResponse } from 'next/server';
import { queryOne, execute } from '@/lib/db';
import { generateSecureToken } from '@/lib/auth/password';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email } = body;

    if (!email || typeof email !== 'string') {
      return NextResponse.json(
        { error: 'Please enter your email address.' },
        { status: 400 }
      );
    }

    const cleanEmail = email.trim().toLowerCase();
    const user = queryOne<{ id: string }>(
      `SELECT id FROM users WHERE email = ?`,
      [cleanEmail]
    );

    if (!user) {
      // Don't leak user existence in production; return generic success
      return NextResponse.json({
        success: true,
        message: 'If an account exists for that email, a password reset link has been prepared.',
      });
    }

    // Generate token
    const token = generateSecureToken(32);
    const id = `rst-${Date.now()}-${generateSecureToken(4)}`;
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 60 * 60 * 1000).toISOString(); // 1 hour

    // Invalidate old reset tokens for this user
    execute(`DELETE FROM password_resets WHERE user_id = ?`, [user.id]);

    execute(
      `INSERT INTO password_resets (id, user_id, token, expires_at, created_at) VALUES (?, ?, ?, ?, ?)`,
      [id, user.id, token, expiresAt, now.toISOString()]
    );

    return NextResponse.json({
      success: true,
      message: 'If an account exists for that email, a password reset link has been prepared.',
      resetToken: token, // Provided for easy local/demo verification
      resetUrl: `/reset-password?token=${token}`,
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    return NextResponse.json(
      { error: 'An unexpected error occurred.' },
      { status: 500 }
    );
  }
}
