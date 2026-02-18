import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { isAuthorized, unauthorizedResponse } from '@/lib/auth';
import { getAmsterdamDayBounds, todayInAmsterdam } from '@/lib/timezone';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  if (!isAuthorized(req)) return unauthorizedResponse();
  
  const { searchParams } = new URL(req.url);
  const date = searchParams.get('date') ?? todayInAmsterdam();
  
  const { start, end } = getAmsterdamDayBounds(date);
  
  const db = getDb();
  // Entries that overlap with the day: start_time < end AND (end_time IS NULL OR end_time > start)
  const entries = db.prepare(`
    SELECT id, category, start_time, end_time, note
    FROM entries
    WHERE start_time < ? AND (end_time IS NULL OR end_time > ?)
    ORDER BY start_time ASC
  `).all(end, start) as Array<{
    id: number;
    category: string;
    start_time: number;
    end_time: number | null;
    note: string | null;
  }>;
  
  return NextResponse.json(entries);
}
