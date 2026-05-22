import { getSupabaseAsync } from './supabase';
import { getSDK } from '../game/useTossSDK';

export interface LeaderboardEntry {
  user_hash: string;
  name: string;
  score: number;
  gold_grams: number;
  created_at: string;
}

let cachedUserHash: string | null = null;
const NICKNAME_KEY = 'gold-zzogi-nickname';

export function getNickname(): string {
  return localStorage.getItem(NICKNAME_KEY) || '금짹이';
}

export async function setNickname(name: string): Promise<void> {
  const trimmed = name.trim().slice(0, 12) || '금짹이';
  localStorage.setItem(NICKNAME_KEY, trimmed);
  try {
    const sb = await getSupabaseAsync();
    if (!sb) return;
    const userHash = await getUserHash();
    await sb.from('leaderboard').update({ name: trimmed }).eq('user_hash', userHash);
  } catch { /* ignore */ }
}

async function getUserHash(): Promise<string> {
  if (cachedUserHash) return cachedUserHash;
  try {
    const sdk = await getSDK();
    if (sdk) {
      const result = await sdk.getAnonymousKey();
      if (result && result !== 'ERROR') {
        cachedUserHash = result.hash;
        return cachedUserHash;
      }
    }
  } catch { /* fallback */ }
  let hash = localStorage.getItem('gold-zzogi-user-hash');
  if (!hash) {
    hash = 'local_' + Math.random().toString(36).slice(2);
    localStorage.setItem('gold-zzogi-user-hash', hash);
  }
  cachedUserHash = hash;
  return hash;
}

export async function submitToLeaderboard(score: number, goldGrams: number): Promise<void> {
  try {
    const sb = await getSupabaseAsync();
    if (!sb) return;
    const userHash = await getUserHash();
    await sb.from('leaderboard').insert({
      user_hash: userHash,
      name: getNickname(),
      score,
      gold_grams: goldGrams,
    });
  } catch (e) {
    console.warn('[금짹이] Failed to submit leaderboard:', e);
  }
}

export async function getTopScores(limit: number = 20): Promise<LeaderboardEntry[]> {
  try {
    const sb = await getSupabaseAsync();
    if (!sb) return [];
    const { data } = await sb
      .from('leaderboard_top')
      .select('*')
      .order('score', { ascending: false })
      .limit(limit);
    return data ?? [];
  } catch {
    return [];
  }
}

export async function getMyBest(): Promise<LeaderboardEntry | null> {
  try {
    const sb = await getSupabaseAsync();
    if (!sb) return null;
    const userHash = await getUserHash();
    const { data } = await sb
      .from('leaderboard')
      .select('*')
      .eq('user_hash', userHash)
      .order('score', { ascending: false })
      .limit(1)
      .single();
    return data ?? null;
  } catch {
    return null;
  }
}

export async function getMyRank(): Promise<number | null> {
  try {
    const myBest = await getMyBest();
    if (!myBest) return null;
    const sb = await getSupabaseAsync();
    if (!sb) return null;
    const { count } = await sb
      .from('leaderboard_top')
      .select('*', { count: 'exact', head: true })
      .gt('score', myBest.score);
    return (count ?? 0) + 1;
  } catch {
    return null;
  }
}

export { getUserHash };
