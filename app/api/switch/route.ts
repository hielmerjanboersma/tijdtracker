import { NextRequest, NextResponse } from 'next/server';
import { getDb, CATEGORIES } from '@/lib/db';
import { isAuthorized, unauthorizedResponse } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  if (!isAuthorized(req)) return unauthorizedResponse();
  
  const body = await req.json();
  const { category, note } = body as { category: string; note?: string };
  
  if (!category || !CATEGORIES.includes(category as typeof CATEGORIES[number])) {
    return NextResponse.json({ error: 'Invalid category' }, { status: 400 });
  }
  
  const db = getDb();
  const now = Date.now();
  
  const current = db.prepare(
    'SELECT id, category, start_time, note FROM entries WHERE end_time IS NULL ORDER BY start_time DESC LIMIT 1'
  ).get() as { id: number; category: string; start_time: number; note: string | null } | undefined;
  
  // If same category is already active, return current (idempotent)
  if (current && current.category === category) {
    return NextResponse.json({
      id: current.id,
      category: current.category,
      start_time: current.start_time,
    });
  }
  
  // Close current entry if exists
  if (current) {
    db.prepare('UPDATE entries SET end_time = ?, updated_at = ? WHERE id = ?')
      .run(now, now, current.id);
  }
  
  // Open new entry
  const result = db.prepare(
    'INSERT INTO entries (category, start_time, end_time, note, created_at, updated_at) VALUES (?, ?, NULL, ?, ?, ?)'
  ).run(category, now, note ?? null, now, now);
  
  return NextResponse.json({
    id: result.lastInsertRowid,
    category,
    start_time: now,
  });
}
