import { NextRequest, NextResponse } from 'next/server';
import { getDb, CATEGORIES, Entry } from '@/lib/db';
import { isAuthorized, unauthorizedResponse } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!isAuthorized(req)) return unauthorizedResponse();
  
  const { id } = await params;
  const entryId = parseInt(id);
  if (isNaN(entryId)) {
    return NextResponse.json({ error: 'Invalid id' }, { status: 400 });
  }
  
  const db = getDb();
  const existing = db.prepare('SELECT * FROM entries WHERE id = ?').get(entryId) as Entry | undefined;
  if (!existing) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
  
  const body = await req.json();
  const { category, start_time, end_time, note } = body as {
    category?: string;
    start_time?: number;
    end_time?: number | null;
    note?: string | null;
  };
  
  if (category && !CATEGORIES.includes(category as typeof CATEGORIES[number])) {
    return NextResponse.json({ error: 'Invalid category' }, { status: 400 });
  }
  
  const newCategory = category ?? existing.category;
  const newStartTime = start_time ?? existing.start_time;
  const newEndTime = end_time !== undefined ? end_time : existing.end_time;
  const newNote = note !== undefined ? note : existing.note;
  const now = Date.now();
  
  db.prepare(`
    UPDATE entries
    SET category = ?, start_time = ?, end_time = ?, note = ?, updated_at = ?
    WHERE id = ?
  `).run(newCategory, newStartTime, newEndTime, newNote, now, entryId);
  
  const updated = db.prepare('SELECT * FROM entries WHERE id = ?').get(entryId) as Entry;
  return NextResponse.json(updated);
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!isAuthorized(req)) return unauthorizedResponse();
  
  const { id } = await params;
  const entryId = parseInt(id);
  if (isNaN(entryId)) {
    return NextResponse.json({ error: 'Invalid id' }, { status: 400 });
  }
  
  const db = getDb();
  const result = db.prepare('DELETE FROM entries WHERE id = ?').run(entryId);
  if (result.changes === 0) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
  
  return NextResponse.json({ ok: true });
}
