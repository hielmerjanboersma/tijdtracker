import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { isAuthorized, unauthorizedResponse } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  if (!isAuthorized(req)) return unauthorizedResponse();
  
  const db = getDb();
  const entry = db.prepare(
    'SELECT id, category, start_time, note FROM entries WHERE end_time IS NULL ORDER BY start_time DESC LIMIT 1'
  ).get() as { id: number; category: string; start_time: number; note: string | null } | undefined;
  
  return NextResponse.json(entry ?? null);
}
