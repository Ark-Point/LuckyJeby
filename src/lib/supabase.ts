// Supabase 완전 지연 로드 — 모듈 import 자체를 사용 시점까지 미룸
const SUPABASE_URL = 'https://gufoopzwunttgxlzmsfz.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imd1Zm9vcHp3dW50dGd4bHptc2Z6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzUwOTkxMzIsImV4cCI6MjA5MDY3NTEzMn0.8pn4pvTWGzb8pVV5eHsEOOkA_kcIF9SQ7N2i78xhlVo';

let _client: ReturnType<typeof import('@supabase/supabase-js').createClient> | null = null;

export async function getSupabaseAsync() {
  if (_client) return _client;
  try {
    const { createClient } = await import('@supabase/supabase-js');
    _client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    return _client;
  } catch (e) {
    console.warn('[금짹이] Supabase load failed:', e);
    return null;
  }
}
