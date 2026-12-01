import { NextResponse } from 'next/server';
import { SESSION_COOKIE_NAME, signSessionToken } from '@/lib/auth';
import { createUser } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      name?: string;
      email?: string;
      password?: string;
    };
    const name = body.name?.trim() ?? '';
    const email = body.email?.trim() ?? '';
    const password = body.password ?? '';

    if (!name || !email || password.length < 6) {
      return NextResponse.json(
        { error: 'Name, valid email, and password (min 6 characters) are required.' },
        { status: 400 }
      );
    }

    const user = await createUser({ name, email, password });
    const token = await signSessionToken({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });

    const { passwordHash: _ignored, ...publicUser } = user;
    void _ignored;

    const response = NextResponse.json({ user: publicUser }, { status: 201 });
    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });
    return response;
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to register.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
