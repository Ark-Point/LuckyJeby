// Toss SDK integration helpers
// Gracefully degrade when running outside Toss app

import { AD_GROUP_IDS } from '../lib/adConfig';

let sdkModule: typeof import('@apps-in-toss/web-framework') | null = null;
let sdkResolved = false;

export async function getSDK() {
  if (sdkResolved) return sdkModule;
  try {
    sdkModule = await import('@apps-in-toss/web-framework');
  } catch {
    console.warn('[금짹이] Toss SDK not available, running in standalone mode');
    sdkModule = null;
  }
  sdkResolved = true;
  return sdkModule;
}

export async function haptic(type: 'tap' | 'success' | 'error' | 'confetti' = 'tap') {
  try {
    const sdk = await getSDK();
    await sdk?.generateHapticFeedback({ type });
  } catch { /* ignore */ }
}

export async function submitScore(score: number) {
  try {
    const sdk = await getSDK();
    return await sdk?.submitGameCenterLeaderBoardScore({ score: String(score) });
  } catch (e) {
    console.warn('[금짹이] Failed to submit score:', e);
    return undefined;
  }
}

export async function openLeaderboard() {
  try {
    const sdk = await getSDK();
    await sdk?.openGameCenterLeaderboard();
  } catch (e) {
    console.warn('[금짹이] Failed to open leaderboard:', e);
  }
}

export async function shareScore(coins: number, goldGrams: number) {
  try {
    const sdk = await getSDK();
    const goldStr = formatGold(goldGrams);
    await sdk?.share({
      message: `금짹이와 금 모으기에서 금화 ${coins}개를 모아 ${goldStr}g 금을 획득했어요! 도전해보세요!`,
    });
  } catch (e) {
    console.warn('[금짹이] Failed to share:', e);
  }
}

export async function keepScreenAwake(enabled: boolean) {
  try {
    const sdk = await getSDK();
    await sdk?.setScreenAwakeMode({ enabled });
  } catch { /* ignore */ }
}

// Reward ad — 중복 호출 방지
let adBusy = false;

export async function showRewardAd(): Promise<boolean> {
  if (adBusy) return false;
  adBusy = true;

  const adGroupId = AD_GROUP_IDS.rewarded;
  try {
    const sdk = await getSDK();
    if (!sdk) {
      console.log('[금짹이] Simulating ad in standalone mode');
      adBusy = false;
      return true;
    }

    if (!sdk.GoogleAdMob?.loadAppsInTossAdMob) {
      console.warn('[금짹이] GoogleAdMob not available');
      adBusy = false;
      return false;
    }

    await new Promise<void>((resolve, reject) => {
      sdk.GoogleAdMob.loadAppsInTossAdMob({
        options: { adGroupId },
        onEvent: (event) => { if (event.type === 'loaded') resolve(); },
        onError: (err) => reject(err),
      });
    });

    const result = await new Promise<boolean>((resolve) => {
      sdk.GoogleAdMob.showAppsInTossAdMob({
        options: { adGroupId },
        onEvent: (event) => {
          if (event.type === 'userEarnedReward') resolve(true);
          else if (event.type === 'dismissed') resolve(false);
        },
        onError: () => resolve(false),
      });
    });

    adBusy = false;
    return result;
  } catch (e) {
    console.warn('[금짹이] Ad not available:', e);
    adBusy = false;
    return false;
  }
}

// Grant promotion reward (gold → Toss points)
export async function grantGoldReward(
  promotionCode: string,
  amount: number
): Promise<{ success: boolean; message: string }> {
  try {
    const sdk = await getSDK();
    if (!sdk) {
      return { success: false, message: '토스 앱에서만 인출할 수 있어요.' };
    }

    const result = await sdk.grantPromotionRewardForGame({
      params: { promotionCode, amount },
    });

    if (!result) {
      return { success: false, message: '지원하지 않는 앱 버전이에요.' };
    }
    if (result === 'ERROR') {
      return { success: false, message: '알 수 없는 오류가 발생했어요.' };
    }
    if ('key' in result) {
      return { success: true, message: '토스 포인트로 전환되었어요!' };
    }
    if ('errorCode' in result) {
      return { success: false, message: `[${result.errorCode}] ${result.message}` };
    }
    return { success: false, message: '전환에 실패했어요.' };
  } catch (e) {
    console.warn('[금짹이] Failed to grant reward:', e);
    return { success: false, message: '전환 중 오류가 발생했어요.' };
  }
}

function getRewardErrorMessage(code: string): string {
  switch (code) {
    case '40000': return '게임 앱에서만 사용할 수 있어요.';
    case '4100': return '프로모션 정보를 찾을 수 없어요.';
    case '4104': return '프로모션이 중지되었어요.';
    case '4105': return '프로모션이 종료되었어요.';
    case '4112': return '프로모션 예산이 소진되었어요.';
    case '4113': return '이미 지급된 내역이에요.';
    case '4114': return `1회 지급 한도를 초과했어요. (${code})`;
    default: return `전환에 실패했어요. (${code})`;
  }
}

export function formatGold(grams: number): string {
  if (grams === 0) return '0';
  if (grams >= 0.001) return grams.toFixed(4);
  if (grams >= 0.0001) return grams.toFixed(5);
  return grams.toFixed(6);
}

// 금(g) → 원화 환산 (1돈=3.75g 기준, 금 시세 반영)
let _goldPricePerGram = 254400; // fallback: 954,000원/돈 ÷ 3.75g

export function setGoldPricePerGram(pricePerDon: number): void {
  _goldPricePerGram = pricePerDon / 3.75;
}

export function goldToPoints(grams: number): number {
  return Math.floor(grams * _goldPricePerGram);
}

export function pointsToGold(points: number): number {
  return points / _goldPricePerGram;
}
