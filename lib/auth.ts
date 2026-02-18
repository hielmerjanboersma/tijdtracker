import { NextRequest } from 'next/server';

const API_KEY = 'tijdtracker-local';

export function isAuthorized(req: NextRequest): boolean {
  // Allow localhost without key
  const forwarded = req.headers.get('x-forwarded-for');
  const remoteAddr = forwarded?.split(',')[0]?.trim() ?? '';
  
  if (
    remoteAddr === '127.0.0.1' ||
    remoteAddr === '::1' ||
    remoteAddr === 'localhost' ||
    remoteAddr === '' // same-origin / server-side
  ) {
    return true;
  }

  // Check API key header
  const apiKey = req.headers.get('x-api-key');
  if (apiKey === API_KEY) {
    return true;
  }

  return false;
}

export function unauthorizedResponse() {
  return new Response(JSON.stringify({ error: 'Unauthorized' }), {
    status: 401,
    headers: { 'Content-Type': 'application/json' },
  });
}
