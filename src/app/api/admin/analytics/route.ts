import { NextResponse } from 'next/server';
import { AuthError, requireAdminUser } from '@/lib/auth';
import { getAdminAnalytics } from '@/lib/db';

export async function GET() {
  try {
    await requireAdminUser();
    const analytics = await getAdminAnalytics();
    return NextResponse.json(analytics);
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: 'Unable to load analytics.' }, { status: 500 });
  }
}
