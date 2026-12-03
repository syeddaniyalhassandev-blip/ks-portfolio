import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import {
  COOKIE_NAME,
  SESSION_SECONDS,
  isAdmin,
  isValidPassword,
  createSessionToken,
} from '@/lib/auth';

export async function POST(request) {
  try {
    if (!process.env.ADMIN_PASSWORD) {
      console.error('ADMIN_PASSWORD is not set; admin login is disabled');
      return NextResponse.json({ error: 'Admin login is not configured' }, { status: 500 });
    }

    const { password } = await request.json();

    if (!isValidPassword(password)) {
      return NextResponse.json({ error: 'Incorrect password' }, { status: 401 });
    }

    const cookieStore = await cookies();
    cookieStore.set(COOKIE_NAME, createSessionToken(), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: SESSION_SECONDS,
    });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Authentication failed' }, { status: 500 });
  }
}

export async function GET() {
  const cookieStore = await cookies();
  return NextResponse.json({ authenticated: isAdmin(cookieStore) });
}

export async function DELETE() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
  return NextResponse.json({ success: true });
}
