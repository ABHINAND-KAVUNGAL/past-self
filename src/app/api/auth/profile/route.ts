import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/session';
import { queryOne, execute } from '@/lib/db';
import { hashPassword, verifyPassword } from '@/lib/auth/password';

export async function PATCH(req: Request) {
  try {
    const user = getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 });
    }

    const body = await req.json();
    const { name, currentPassword, newPassword } = body;
    const now = new Date().toISOString();

    // Update name if requested
    if (name && typeof name === 'string' && name.trim()) {
      execute(`UPDATE users SET name = ?, updated_at = ? WHERE id = ?`, [
        name.trim(),
        now,
        user.id,
      ]);
    }

    // Update password if requested
    if (newPassword) {
      if (!currentPassword) {
        return NextResponse.json(
          { error: 'Current password is required to set a new password.' },
          { status: 400 }
        );
      }

      if (typeof newPassword !== 'string' || newPassword.length < 8) {
        return NextResponse.json(
          { error: 'New password must be at least 8 characters.' },
          { status: 400 }
        );
      }

      const dbUser = queryOne<{ password_hash: string }>(
        `SELECT password_hash FROM users WHERE id = ?`,
        [user.id]
      );

      if (!dbUser || !verifyPassword(currentPassword, dbUser.password_hash)) {
        return NextResponse.json(
          { error: 'Current password is incorrect.' },
          { status: 400 }
        );
      }

      const newHash = hashPassword(newPassword);
      execute(`UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?`, [
        newHash,
        now,
        user.id,
      ]);
    }

    const updatedUser = queryOne<{ id: string; name: string; email: string; created_at: string }>(
      `SELECT id, name, email, created_at FROM users WHERE id = ?`,
      [user.id]
    );

    return NextResponse.json({
      success: true,
      user: updatedUser,
      message: 'Profile updated successfully.',
    });
  } catch (error) {
    console.error('Update profile error:', error);
    return NextResponse.json(
      { error: 'Failed to update profile.' },
      { status: 500 }
    );
  }
}
