// Amsterdam timezone utilities
const TZ = 'Europe/Amsterdam';

/**
 * Returns the start of day (midnight) in Amsterdam timezone as a Unix timestamp (ms).
 */
export function getAmsterdamDayBounds(dateStr: string): { start: number; end: number } {
  // dateStr: "YYYY-MM-DD"
  const start = new Date(`${dateStr}T00:00:00`);
  const startMs = dateInAmsterdam(dateStr, 0, 0, 0);
  const endMs = dateInAmsterdam(dateStr, 23, 59, 59, 999);
  return { start: startMs, end: endMs + 1 }; // end is exclusive midnight next day
}

function dateInAmsterdam(dateStr: string, h: number, m: number, s: number, ms = 0): number {
  // Use Intl to figure out offset
  const dt = new Date(`${dateStr}T${pad(h)}:${pad(m)}:${pad(s)}.${String(ms).padStart(3, '0')}`);
  // We need to interpret this as Amsterdam local time
  // Strategy: format a UTC date in Amsterdam TZ and adjust
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
  
  // Binary search or offset approach
  // Simpler: construct date as if it's local, then find offset
  const naive = new Date(`${dateStr}T${pad(h)}:${pad(m)}:${pad(s)}Z`);
  const parts = formatter.formatToParts(naive);
  const pmap: Record<string, string> = {};
  for (const p of parts) pmap[p.type] = p.value;
  
  const utcHour = parseInt(pmap['hour']);
  const utcDay = pmap['day'];
  const utcMonth = pmap['month'];
  const utcYear = pmap['year'];
  
  // Offset = local time - UTC time
  // We want Amsterdam local = h:m:s on dateStr
  // Try: start with UTC = desired - typical_offset and iterate once
  // Use a simple two-iteration approach
  let guess = naive.getTime();
  for (let i = 0; i < 3; i++) {
    const gDate = new Date(guess);
    const gParts = formatter.formatToParts(gDate);
    const gmap: Record<string, string> = {};
    for (const p of gParts) gmap[p.type] = p.value;
    
    const gYear = parseInt(gmap['year']);
    const gMonth = parseInt(gmap['month']) - 1;
    const gDay = parseInt(gmap['day']);
    const gHour = parseInt(gmap['hour'] === '24' ? '0' : gmap['hour']);
    const gMin = parseInt(gmap['minute']);
    const gSec = parseInt(gmap['second']);
    
    const target = new Date(parseInt(dateStr.slice(0,4)), parseInt(dateStr.slice(5,7))-1, parseInt(dateStr.slice(8,10)), h, m, s, ms);
    const got = new Date(gYear, gMonth, gDay, gHour, gMin, gSec, 0);
    const diff = target.getTime() - got.getTime();
    guess += diff;
  }
  return guess;
}

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

/**
 * Get today's date string in Amsterdam timezone: "YYYY-MM-DD"
 */
export function todayInAmsterdam(): string {
  return new Date().toLocaleDateString('en-CA', { timeZone: TZ });
}

/**
 * Format a date string array for history: past N days in Amsterdam timezone.
 */
export function pastDays(n: number): string[] {
  const result: string[] = [];
  const today = todayInAmsterdam();
  for (let i = 0; i < n; i++) {
    const d = new Date(today + 'T12:00:00Z');
    d.setUTCDate(d.getUTCDate() - i);
    result.push(d.toLocaleDateString('en-CA', { timeZone: TZ }));
  }
  return result;
}
