// Gold Rush Economy System

import { getSDK } from './useTossSDK';

const GOLD_PER_COIN = 0.000016; // 5판에 ~1P (254,400원/g 기준)
const MAX_FREE_ATTEMPTS = 5;
const MAX_AD_ATTEMPTS = 10;

export interface EconomyState {
  totalGoldGrams: number;
  todayAttempts: number;
  todayAdAttempts: number;
  todayAdsWatched: number;
  lastPlayDate: string; // YYYY-MM-DD
  pendingCoins: number; // coins from last game, not yet converted
  lifetimeCoins: number;
  lifetimeGames: number;
  bestScore: number;
  // 출석체크 (28일 사이클)
  checkinCount: number; // 현재 사이클 누적 출석 일수
  lastCheckinDate: string; // 마지막 출석 날짜
  todayCheckedIn: boolean; // 오늘 출석 완료 여부
  // 포인트 환전
  todayClaims: number; // 오늘 환전 횟수
}

function getTodayStr(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function createDefaultState(): EconomyState {
  return {
    totalGoldGrams: 0,
    todayAttempts: 0,
    todayAdAttempts: 0,
    todayAdsWatched: 0,
    lastPlayDate: getTodayStr(),
    pendingCoins: 0,
    lifetimeCoins: 0,
    lifetimeGames: 0,
    bestScore: 0,
    checkinCount: 0,
    lastCheckinDate: '',
    todayCheckedIn: false,
    todayClaims: 0,
  };
}

function resetIfNewDay(state: EconomyState): EconomyState {
  const today = getTodayStr();
  if (state.lastPlayDate !== today) {
    return {
      ...state,
      todayAttempts: 0,
      todayAdAttempts: 0,
      todayAdsWatched: 0,
      todayCheckedIn: false,
      todayClaims: 0,
      lastPlayDate: today,
    };
  }
  return state;
}

// 더 많은 데이터를 가진 쪽을 선택 (localStorage → sdk.Storage 마이그레이션 대응)
function pickRicher(a: EconomyState | null, b: EconomyState | null): EconomyState | null {
  if (!a) return b;
  if (!b) return a;
  if (a.lifetimeGames >= b.lifetimeGames && a.totalGoldGrams >= b.totalGoldGrams) return a;
  if (b.lifetimeGames >= a.lifetimeGames && b.totalGoldGrams >= a.totalGoldGrams) return b;
  // 어느 한쪽이 명확히 크지 않으면 금(자산) 기준으로
  return a.totalGoldGrams >= b.totalGoldGrams ? a : b;
}

function tryParse(raw: string | null): EconomyState | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    return { ...createDefaultState(), ...parsed };
  } catch {
    return null;
  }
}

export class Economy {
  private state: EconomyState;
  private loaded = false;
  private storageKey = 'gold-zzogi-economy';

  constructor() {
    this.state = createDefaultState();
  }

  async load(): Promise<void> {
    const sdk = await getSDK();

    let nativeState: EconomyState | null = null;
    let localState: EconomyState | null = null;

    // sdk.Storage (네이티브 저장소) 우선
    if (sdk) {
      try {
        nativeState = tryParse(await sdk.Storage.getItem(this.storageKey));
      } catch { /* native read 실패 */ }
    }

    // localStorage도 확인 (기존 데이터 마이그레이션 + standalone fallback)
    try {
      localState = tryParse(localStorage.getItem(this.storageKey));
    } catch { /* localStorage 접근 불가 */ }

    const best = pickRicher(nativeState, localState);
    if (best) {
      this.state = best;
    }

    // localStorage에만 있던 데이터를 네이티브로 마이그레이션
    if (sdk && !nativeState && localState) {
      try {
        await sdk.Storage.setItem(this.storageKey, JSON.stringify(this.state));
        localStorage.removeItem(this.storageKey);
      } catch { /* 마이그레이션 실패는 다음에 재시도 */ }
    }

    this.state = resetIfNewDay(this.state);
    // MAX_FREE_ATTEMPTS가 줄었을 때 기존 데이터 보정
    if (this.state.todayAttempts > MAX_FREE_ATTEMPTS + this.state.todayAdAttempts) {
      this.state.todayAttempts = 0;
      this.state.todayAdAttempts = 0;
    }
    this.loaded = true;
  }

  async save(): Promise<void> {
    // load 전에 save 호출되면 기존 데이터 덮어쓰기 방지
    if (!this.loaded) return;

    const raw = JSON.stringify(this.state);
    const sdk = await getSDK();

    if (sdk) {
      try {
        await sdk.Storage.setItem(this.storageKey, raw);
        return;
      } catch { /* native write 실패 → localStorage fallback */ }
    }

    try {
      localStorage.setItem(this.storageKey, raw);
    } catch { /* ignore */ }
  }

  getState(): EconomyState {
    this.state = resetIfNewDay(this.state);
    return { ...this.state };
  }

  // --- Attempts ---

  getRemainingAttempts(): number {
    this.state = resetIfNewDay(this.state);
    const total = MAX_FREE_ATTEMPTS + this.state.todayAdAttempts;
    return Math.max(0, total - this.state.todayAttempts);
  }

  canPlay(): boolean {
    return this.getRemainingAttempts() > 0;
  }

  canWatchAdForAttempt(): boolean {
    this.state = resetIfNewDay(this.state);
    return this.state.todayAdAttempts < MAX_AD_ATTEMPTS;
  }

  useAttempt(): boolean {
    this.state = resetIfNewDay(this.state);
    if (!this.canPlay()) return false;
    this.state.todayAttempts++;
    this.state.lifetimeGames++;
    this.save();
    return true;
  }

  addAdAttempt(): void {
    this.state = resetIfNewDay(this.state);
    this.state.todayAdAttempts++;
    this.state.todayAdsWatched++;
    this.save();
  }

  // --- Coins & Gold ---

  setPendingCoins(coins: number): void {
    this.state.pendingCoins = coins;
    this.state.lifetimeCoins += coins;
    this.save();
  }

  convertCoinsToGold(): number {
    const coins = this.state.pendingCoins;
    if (coins <= 0) return 0;
    const goldEarned = coins * GOLD_PER_COIN;
    this.state.totalGoldGrams += goldEarned;
    this.state.pendingCoins = 0;
    this.state.todayAdsWatched++;
    this.save();
    return goldEarned;
  }

  // --- Best Score ---

  getBestScore(): number {
    return this.state.bestScore;
  }

  updateBestScore(score: number): boolean {
    if (score > this.state.bestScore) {
      this.state.bestScore = score;
      this.save();
      return true;
    }
    return false;
  }

  // --- Tap gold (홈 캐릭터 탭) ---

  addTapGold(amount: number): void {
    this.state.totalGoldGrams += amount;
    this.save();
  }

  // --- 출석체크 (28일 사이클) ---

  static readonly CHECKIN_GOLD = 0.00002; // 매일 5원 상당
  static readonly CHECKIN_CYCLE = 28;
  // 누적 보상: { 일수: 보너스 금(g) }
  static readonly CHECKIN_MILESTONES: Record<number, number> = {
    7: 0.00004,   // ~10원
    14: 0.0002,   // ~50원
    28: 0.0004,   // ~100원
  };

  canCheckin(): boolean {
    this.state = resetIfNewDay(this.state);
    return !this.state.todayCheckedIn;
  }

  checkin(): { gold: number; count: number; bonus: number } {
    this.state = resetIfNewDay(this.state);

    // 28일 다 채웠으면 리셋
    if (this.state.checkinCount >= Economy.CHECKIN_CYCLE) {
      this.state.checkinCount = 0;
    }

    this.state.checkinCount++;
    this.state.lastCheckinDate = getTodayStr();
    this.state.todayCheckedIn = true;

    // 보상 계산
    let gold = Economy.CHECKIN_GOLD;
    const bonus = Economy.CHECKIN_MILESTONES[this.state.checkinCount] ?? 0;
    gold += bonus;

    this.state.totalGoldGrams += gold;
    this.save();

    return { gold, count: this.state.checkinCount, bonus };
  }

  // --- Toss 포인트 전환 (금 → 포인트, 부분 차감) ---

  static readonly FREE_CLAIMS = 5; // 하루 5회까지 동일 비용

  canClaimReward(): boolean {
    return this.state.totalGoldGrams > 0;
  }

  getClaimCost(basePoints: number): number {
    this.state = resetIfNewDay(this.state);
    if (this.state.todayClaims < Economy.FREE_CLAIMS) return basePoints;
    const penalty = this.state.todayClaims - Economy.FREE_CLAIMS;
    return basePoints * Math.pow(2, penalty + 1);
  }

  addClaim(): void {
    this.state = resetIfNewDay(this.state);
    this.state.todayClaims++;
    this.save();
  }

  withdrawGold(grams: number): void {
    this.state.totalGoldGrams = Math.max(0, this.state.totalGoldGrams - grams);
    this.save();
  }

  // --- Constants (for UI) ---
  static readonly GOLD_PER_COIN = GOLD_PER_COIN;
  static readonly MAX_FREE_ATTEMPTS = MAX_FREE_ATTEMPTS;
  static readonly MAX_AD_ATTEMPTS = MAX_AD_ATTEMPTS;
}
