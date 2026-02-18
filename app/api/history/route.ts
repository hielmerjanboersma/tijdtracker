import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { isAuthorized, unauthorizedResponse } from '@/lib/auth';
import { getAmsterdamDayBounds, pastDays } from '@/lib/timezone';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  if (!isAuthorized(req)) return unauthorizedResponse();
  
  const { searchParams } = new URL(req.url);
  const days = parseInt(searchParams.get('days') ?? '7');
  const now = Date.now();
  
  const db = getDb();
  const dates = pastDays(days);
  
  const result = dates.map(date => {
    const { start, end } = getAmsterdamDayBounds(date);
    
    const entries = db.prepare(`
      SELECT category, start_time, end_time
      FROM entries
      WHERE start_time < ? AND (end_time IS NULL OR end_time > ?)
    `).all(end, start) as Array<{
      category: string;
      start_time: number;
      end_time: number | null;
    }>;
    
    const totals: Record<string, number> = {};
    
    for (const entry of entries) {
      const clippedStart = Math.max(entry.start_time, start);
      const effectiveEnd = entry.end_time ?? now;
      const clippedEnd = Math.min(effectiveEnd, end);
      const seconds = Math.max(0, Math.floor((clippedEnd - clippedStart) / 1000));
      if (seconds > 0) {
        totals[entry.category] = (totals[entry.category] ?? 0) + seconds;
      }
    }
    
    return { date, totals };
  });
  
  return NextResponse.json(result);
}
