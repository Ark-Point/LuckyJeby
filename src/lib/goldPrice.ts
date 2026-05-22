import { getSupabaseAsync } from './supabase';

const FALLBACK_PRICE = 954000;
let cachedPrice: number | null = null;
let cachedAt = 0;
const CACHE_TTL = 1000 * 60 * 30;

export async function getGoldPricePerDon(): Promise<number> {
  const now = Date.now();
  if (cachedPrice && now - cachedAt < CACHE_TTL) return cachedPrice;

  try {
    const sb = await getSupabaseAsync();
    if (!sb) { cachedPrice = FALLBACK_PRICE; cachedAt = now; return FALLBACK_PRICE; }

    const { data, error } = await sb
      .from('settings')
      .select('value')
      .eq('key', 'gold_price_per_don')
      .single();

    if (!error && data?.value) {
      cachedPrice = Number(data.value);
      cachedAt = now;
      return cachedPrice;
    }
  } catch { /* fallback */ }

  cachedPrice = FALLBACK_PRICE;
  cachedAt = now;
  return FALLBACK_PRICE;
}
