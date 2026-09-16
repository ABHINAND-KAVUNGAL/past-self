import { NextResponse } from 'next/server';
import { queryOne, execute } from '@/lib/db';
import { hashPassword } from '@/lib/auth/password';
import { invalidateAllUserSessions } from '@/lib/auth/session';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { token, password, confirmPassword } = body;

    if (!token || typeof token !== 'string') {
      return NextResponse.json(
        { error: 'Invalid or missing reset token.' },
        { status: 400 }
      );
    }

    if (!password || typeof password !== 'string' || password.length < 8) {
      return NextResponse.json(
        { error: 'Password must be at least 8 characters long.' },
        { status: 400 }
      );
    }

    if (password !== confirmPassword) {
      return NextResponse.json(
        { error: 'Passwords do not match.' },
        { status: 400 }
      );
    }

    const resetRecord = queryOne<{ id: string; user_id: string; expires_at: string }>(
      `SELECT id, user_id, expires_at FROM password_resets WHERE token = ?`,
      [token]
    );

    if (!resetRecord) {
      return NextResponse.json(
        { error: 'Invalid or expired password reset link.' },
        { status: 400 }
      );
    }

    const now = new Date().toISOString();
    if (resetRecord.expires_at < now) {
      execute(`DELETE FROM password_resets WHERE id = ?`, [resetRecord.id]);
      return NextResponse.json(
        { error: 'This password reset link has expired. Please request a new one.' },
        { status: 400 }
      );
    }

    // Update password
    const newHash = hashPassword(password);
    execute(`UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?`, [
      newHash,
      now,
      resetRecord.user_id,
    ]);

    // Clean up reset token
    execute(`DELETE FROM password_resets WHERE user_id = ?`, [resetRecord.user_id]);

    // Invalidate prior sessions
    invalidateAllUserSessions(resetRecord.user_id);

    return NextResponse.json({
      success: true,
      message: 'Password updated successfully. You can now log in with your new password.',
    });
  } catch (error) {
    console.error('Reset password error:', error);
    return NextResponse.json(
      { error: 'An unexpected error occurred.' },
      { status: 500 }
    );
  }
}
