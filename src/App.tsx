import { useEffect, useRef, useState, useCallback } from 'react';
import { FlappyEngine } from './game/engine';
import { Economy } from './game/economy';
import {
  getSDK,
  haptic,
  submitScore,
  shareScore,
  keepScreenAwake,
  showRewardAd,
  formatGold,
  goldToPoints,
  pointsToGold,
  setGoldPricePerGram,
  grantGoldReward,
} from './game/useTossSDK';
import { submitToLeaderboard, getTopScores, getMyRank, getNickname, setNickname, type LeaderboardEntry } from './lib/leaderboard';
import { getGoldPricePerDon } from './lib/goldPrice';
import HeroCharacter from './components/HeroCharacter';
import BannerAd from './components/BannerAd';
import './App.css';

type Screen = 'home' | 'playing' | 'gameover' | 'leaderboard' | 'checkin';

const economy = new Economy();

const TAP_GOLD = 0.0000001; // 탭 1회당 금
const FREE_TAPS = 30; // 무료 탭 횟수

/** 금 숫자를 자릿수별 색상으로 렌더 (금모으기 스타일) */
function GoldNumber({ grams, large }: { grams: number; large?: boolean }) {
  const str = formatGold(grams);
  let significantStarted = false;
  const chars = str.split('').map((ch, i) => {
    if (ch === '.') return <span key={i} className="gn-dim">.</span>;
    if (!significantStarted && ch === '0') {
      return <span key={i} className="gn-dim">{ch}</span>;
    }
    significantStarted = true;
    return <span key={i} className="gn-bright">{ch}</span>;
  });
  return (
    <span className={`gold-number ${large ? 'gold-number-lg' : ''}`}>
      {chars}<span className="gn-unit">g</span>
    </span>
  );
}

function GoldCoin({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  return <span className={`gc ${size === 'lg' ? 'lg' : size === 'sm' ? 'sm' : ''}`}>$</span>;
}

function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<FlappyEngine | null>(null);

  const [screen, setScreen] = useState<Screen>('home');
  const [score, setScore] = useState(0);
  const [coins, setCoins] = useState(0);
  const [bestScore, setBestScore] = useState(economy.getBestScore());
  const [ecoState, setEcoState] = useState(economy.getState());
  const [adLoading, setAdLoading] = useState(false);
  const [goldConverted, setGoldConverted] = useState(false);
  const [withdrawMsg, setWithdrawMsg] = useState('');
  const [loaded, setLoaded] = useState(false);
  const [lbEntries, setLbEntries] = useState<LeaderboardEntry[]>([]);
  const [lbRank, setLbRank] = useState<number | null>(null);
  const [lbLoading, setLbLoading] = useState(false);
  const [nickname, setNicknameState] = useState(getNickname());
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState('');
  const [goldPrice, setGoldPrice] = useState(954000);
  const [tapCount, setTapCount] = useState(0);
  const [tapLocked, setTapLocked] = useState(false);
  const [heroBounce, setHeroBounce] = useState(false);
  const [tapPopup, setTapPopup] = useState<{ gold: number; id: number } | null>(null);
  const [tapBurst, setTapBurst] = useState(0);
  const [checkinMsg, setCheckinMsg] = useState('');

  const refreshEco = useCallback(() => setEcoState(economy.getState()), []);

  const getCanvasSize = useCallback(() => {
    const w = Math.min(window.innerWidth, 420);
    const h = window.innerHeight;
    return { w, h };
  }, []);

  useEffect(() => {
    // SDK 미리 로드 (햅틱 등 즉시 반응하도록)
    getSDK();
    economy.load().then(() => {
      refreshEco();
      setBestScore(economy.getBestScore());
      setLoaded(true);
    });
    getGoldPricePerDon().then((price) => {
      setGoldPrice(price);
      setGoldPricePerGram(price);
    }).catch(() => {});
  }, [refreshEco]);

  // Game canvas init
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !loaded) return;
    const { w, h } = getCanvasSize();
    canvas.width = w;
    canvas.height = h;

    const engine = new FlappyEngine(canvas, {
      onScoreChange: (s, c) => { setScore(s); setCoins(c); },
      onCoinCollect: () => haptic('tap'),
      onGameOver: async (finalScore, finalCoins, best) => {
        setScore(finalScore);
        setCoins(finalCoins);
        economy.updateBestScore(best);
        setBestScore(economy.getBestScore());
        setGoldConverted(false);
        economy.setPendingCoins(finalCoins);
        refreshEco();
        setScreen('gameover');
        haptic('error');
        await submitScore(finalScore);
        submitToLeaderboard(finalScore, economy.getState().totalGoldGrams);
        keepScreenAwake(false);
      },
    });
    engineRef.current = engine;

    const handleResize = () => {
      const { w, h } = getCanvasSize();
      canvas.width = w;
      canvas.height = h;
    };
    window.addEventListener('resize', handleResize);
    return () => { engine.stop(); window.removeEventListener('resize', handleResize); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded]);

  const handlePlay = useCallback(() => {
    if (!economy.canPlay()) return;
    economy.useAttempt();
    refreshEco();
    setScreen('playing');
    setScore(0);
    setCoins(0);
    keepScreenAwake(true);
    haptic('tap');
    const engine = engineRef.current;
    if (engine) { engine.setBestScore(bestScore); engine.start(); }
  }, [bestScore, refreshEco]);

  const handleTap = useCallback(() => {
    if (screen !== 'playing') return;
    engineRef.current?.jump();
  }, [screen]);

  const handleRetry = useCallback(() => {
    if (!economy.canPlay()) { setScreen('home'); refreshEco(); return; }
    economy.useAttempt();
    refreshEco();
    setScreen('playing');
    setScore(0);
    setCoins(0);
    setGoldConverted(false);
    keepScreenAwake(true);
    haptic('tap');
    const engine = engineRef.current;
    if (engine) { engine.setBestScore(bestScore); engine.start(); }
  }, [bestScore, refreshEco]);

  const handleGoHome = useCallback(() => {
    setScreen('home');
    setWithdrawMsg('');
    refreshEco();
  }, [refreshEco]);

  const handleConvertGold = useCallback(async () => {
    if (coins <= 0 || adLoading || goldConverted) return;
    setAdLoading(true);
    haptic('tap');
    const rewarded = await showRewardAd();
    setAdLoading(false);
    if (rewarded) { economy.convertCoinsToGold(); setGoldConverted(true); refreshEco(); haptic('confetti'); }
  }, [coins, adLoading, goldConverted, refreshEco]);

  const handleAdForAttempt = useCallback(async () => {
    if (!economy.canWatchAdForAttempt() || adLoading) return;
    setAdLoading(true);
    haptic('tap');
    const rewarded = await showRewardAd();
    setAdLoading(false);
    if (rewarded) { economy.addAdAttempt(); refreshEco(); haptic('success'); }
  }, [adLoading, refreshEco]);

  const BASE_CLAIM = 10;
  const claimCost = economy.getClaimCost(BASE_CLAIM);

  const handleClaimReward = useCallback(async () => {
    if (!economy.canClaimReward() || adLoading) return;
    const cost = economy.getClaimCost(BASE_CLAIM);
    const totalPoints = goldToPoints(ecoState.totalGoldGrams);
    if (totalPoints < cost) { setWithdrawMsg(`${cost}P부터 전환 가능해요.`); return; }
    setAdLoading(true);
    setWithdrawMsg('');
    haptic('tap');
    const rewarded = await showRewardAd();
    if (!rewarded) { setAdLoading(false); return; }
    const result = await grantGoldReward('01KRHZY8VK6WCXBT43AAD0TJ1Z', BASE_CLAIM);
    if (result.success) {
      economy.withdrawGold(pointsToGold(cost));
      economy.addClaim();
      refreshEco();
      setWithdrawMsg(`토스 포인트 ${BASE_CLAIM}P 지급 완료!`);
      haptic('confetti');
    } else { setWithdrawMsg(result.message); }
    setAdLoading(false);
  }, [adLoading, ecoState.totalGoldGrams, refreshEco]);

  const handleCheckin = useCallback(async () => {
    if (!economy.canCheckin() || adLoading) return;
    setAdLoading(true);
    setCheckinMsg('');
    haptic('tap');
    const rewarded = await showRewardAd();
    if (!rewarded) { setAdLoading(false); return; }
    const result = economy.checkin();
    refreshEco();
    const earnedPoints = goldToPoints(result.gold);
    if (result.bonus > 0) {
      setCheckinMsg(`${result.count}일 출석 보너스! +${earnedPoints}P`);
      haptic('confetti');
    } else {
      setCheckinMsg(`출석 완료! +${earnedPoints}P`);
      haptic('success');
    }
    setAdLoading(false);
  }, [adLoading, refreshEco]);

  const handleLeaderboard = useCallback(async () => {
    haptic('tap');
    setLbLoading(true);
    setScreen('leaderboard');
    const [entries, rank] = await Promise.all([getTopScores(50), getMyRank()]);
    setLbEntries(entries);
    setLbRank(rank);
    setLbLoading(false);
  }, []);

  const handleShare = useCallback(() => { haptic('tap'); shareScore(coins, ecoState.totalGoldGrams); }, [coins, ecoState.totalGoldGrams]);

  // 캐릭터 탭 → 미세 금 적립
  const handleHeroTap = useCallback(() => {
    if (tapLocked || adLoading || !loaded) return;

    if (tapCount >= FREE_TAPS) {
      setTapLocked(true);
      return;
    }

    // 금 적립
    economy.addTapGold(TAP_GOLD);
    refreshEco();
    setTapCount(c => c + 1);

    // 햅틱 + 찌그러짐 → 바운스
    haptic('tap');
    setHeroBounce(true);
    setTimeout(() => setHeroBounce(false), 300);

    // +금 팝업 + 빛 burst
    const now = Date.now();
    setTapPopup({ gold: TAP_GOLD, id: now });
    setTapBurst(now);
    setTimeout(() => setTapPopup(null), 800);
  }, [tapCount, tapLocked, adLoading, refreshEco]);

  const handleTapAdUnlock = useCallback(async () => {
    if (adLoading) return;
    setAdLoading(true);
    haptic('tap');
    const rewarded = await showRewardAd();
    setAdLoading(false);
    if (rewarded) {
      setTapCount(0);
      setTapLocked(false);
      haptic('success');
    }
  }, [adLoading]);

  const handleSaveName = useCallback(async () => {
    const name = nameInput.trim().slice(0, 12) || '금짹이';
    await setNickname(name);
    setNicknameState(name);
    setEditingName(false);
    haptic('success');
    // 리더보드 새로고침
    const entries = await getTopScores(50);
    setLbEntries(entries);
  }, [nameInput]);

  // Touch/Click
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || screen !== 'playing') return;
    const onTouch = (e: TouchEvent) => { e.preventDefault(); handleTap(); };
    const onClick = () => handleTap();
    canvas.addEventListener('touchstart', onTouch, { passive: false });
    canvas.addEventListener('mousedown', onClick);
    return () => { canvas.removeEventListener('touchstart', onTouch); canvas.removeEventListener('mousedown', onClick); };
  }, [handleTap, screen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault();
        if (screen === 'home') handlePlay();
        else if (screen === 'playing') handleTap();
        else if (screen === 'gameover') handleRetry();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [screen, handlePlay, handleTap, handleRetry]);

  const remaining = economy.getRemainingAttempts();

  return (
    <div className="game-container">
      <canvas ref={canvasRef} style={{ display: screen === 'playing' || screen === 'gameover' ? 'block' : 'none' }} />

      {/* HUD */}
      {screen === 'playing' && (
        <div className="hud">
          <GoldCoin size="lg" />
          <div className="current-score">{score}</div>
        </div>
      )}

      {/* ===== HOME DASHBOARD ===== */}
      {screen === 'home' && loaded && (
        <div className="dashboard">
          <div className="dash-content">

            {/* 오늘의 금 시세 */}
            <div className="price-header">
              <div className="price-label">오늘의 금 1돈 값은</div>
              <div className="price-value">
                {goldPrice.toLocaleString()}<span className="price-unit">원</span>
              </div>
              <div className="price-bar" />
            </div>

            {/* 출석체크 */}
            <button className="list-row" onClick={() => setScreen('checkin')}>
              <div className="list-row-left">
                <div className="list-row-icon checkin">
                  {economy.canCheckin() ? '📅' : '✅'}
                </div>
                <div className="list-row-body">
                  <div className="list-row-title">출석 체크</div>
                  <div className="list-row-desc">
                    {economy.canCheckin()
                      ? '출석하고 금을 받으세요!'
                      : `${ecoState.checkinCount}일째 출석 중`}
                  </div>
                </div>
              </div>
              <div className="list-row-chevron">›</div>
            </button>

            {/* 메인 카드: 캐릭터 + 상태 + 금 표시 */}
            <div className="main-card">
              {/* 상태 알약들 */}
              <div className="main-card-stats">
                <div className="mc-stat">
                  <span className="mc-stat-badge">최고 기록</span>
                  <span className="mc-stat-value">{bestScore}점</span>
                </div>
                <div className="mc-stat">
                  <span className="mc-stat-badge">총 게임</span>
                  <span className="mc-stat-value">{ecoState.lifetimeGames}판</span>
                </div>
              </div>

              {/* 캐릭터 — 탭하면 금 적립 */}
              <div className="hero-section">
                <div
                  className={`hero-tap-area ${heroBounce ? 'bounce' : ''}`}
                  onTouchStart={(e) => { e.preventDefault(); handleHeroTap(); }}
                  onMouseDown={handleHeroTap}
                >
                  <HeroCharacter size={200} />
                  {tapBurst > 0 && (
                    <div key={tapBurst} className="tap-burst">
                      {[...Array(8)].map((_, i) => (
                        <span key={i} className="burst-particle" style={{ '--i': i } as React.CSSProperties} />
                      ))}
                    </div>
                  )}
                  {tapPopup && (
                    <div key={tapPopup.id} className="tap-popup">
                      +{formatGold(tapPopup.gold)}g
                    </div>
                  )}
                </div>
                {tapLocked ? (
                  <button className="hero-bubble ad-unlock" onClick={handleTapAdUnlock} disabled={adLoading}>
                    <span className="ad-badge">AD</span>
                    {adLoading ? '잠시만요...' : '광고 보고 이어서 누를 수 있어요'}
                  </button>
                ) : (
                  <div className="hero-bubble">금짹이를 눌러보세요</div>
                )}
              </div>

              {/* 지금까지 모은 금 */}
              <div className="gold-section">
                <div className="gold-label">지금까지 모은 금</div>
                <div className="gold-value">
                  <GoldNumber grams={ecoState.totalGoldGrams} large />
                </div>
                {ecoState.totalGoldGrams > 0 && (
                  <div className="gold-sub">
                    계속 모아보세요!
                  </div>
                )}
              </div>

              {/* 액션 그리드 */}
              <div className="action-grid">
                <button className="action-card" onClick={remaining > 0 ? handlePlay : undefined} disabled={remaining <= 0}>
                  <div className="action-card-icon">⛏️</div>
                  <div className="action-card-title">채굴 시작</div>
                  <div className="action-card-sub">오늘 {remaining}회 남음</div>
                </button>
                {economy.canWatchAdForAttempt() ? (
                  <button className="action-card" onClick={handleAdForAttempt} disabled={adLoading}>
                    <span className="ad-badge">AD</span>
                    <div className="action-card-icon">⚡</div>
                    <div className="action-card-title">추가 채굴</div>
                    <div className="action-card-sub">광고 보고 +1회</div>
                  </button>
                ) : (
                  <button className="action-card" onClick={handleLeaderboard}>
                    <div className="action-card-icon">🏆</div>
                    <div className="action-card-title">리더보드</div>
                    <div className="action-card-sub">순위 확인하기</div>
                  </button>
                )}
              </div>
            </div>

            {/* Banner Ad */}
            <BannerAd />

            {/* 토스 포인트 전환 */}
            {ecoState.totalGoldGrams > 0 && (
              <button
                className="list-row"
                onClick={handleClaimReward}
                disabled={adLoading || goldToPoints(ecoState.totalGoldGrams) < claimCost}
              >
                <div className="list-row-left">
                  <div className="list-row-icon gold">
                    <GoldCoin size="lg" />
                  </div>
                  <div className="list-row-body">
                    <div className="list-row-title">
                      금 <strong>{formatGold(ecoState.totalGoldGrams)}g</strong> 모았어요
                    </div>
                    <div className="list-row-desc">
                      {goldToPoints(ecoState.totalGoldGrams) >= claimCost
                        ? `광고 보고 ${BASE_CLAIM}P 받기 (필요 ${claimCost}P · 보유 ${goldToPoints(ecoState.totalGoldGrams)}P)`
                        : `${claimCost}P부터 전환 가능 (보유 ${goldToPoints(ecoState.totalGoldGrams)}P)`}
                    </div>
                  </div>
                </div>
                <div className="list-row-chevron">›</div>
              </button>
            )}
            {withdrawMsg && <div className="withdraw-msg">{withdrawMsg}</div>}

            {/* Leaderboard row */}
            <button className="list-row" onClick={handleLeaderboard}>
              <div className="list-row-left">
                <div className="list-row-icon trophy">🏆</div>
                <div className="list-row-body">
                  <div className="list-row-title">리더보드</div>
                  <div className="list-row-desc">다른 플레이어와 순위를 비교해보세요</div>
                </div>
              </div>
              <div className="list-row-chevron">›</div>
            </button>

            <div className="dash-spacer" />
          </div>
        </div>
      )}

      {/* ===== GAME OVER (Bottom Sheet) ===== */}
      {screen === 'gameover' && (
        <div className="game-over-overlay">
          <div className="game-over-sheet">
            <div className="sheet-handle" />
            <h2>채굴 종료!</h2>

            <div className="score-card">
              <div className="score-main">
                <div className="label"><GoldCoin size="sm" /> 획득 금화</div>
                <div className="value">{coins}</div>
              </div>
              <div className="score-divider" />
              <div className="score-best">
                <div className="label">최고 기록</div>
                <div className="value">{bestScore}</div>
              </div>
            </div>

            {coins > 0 && (
              <div className="convert-card">
                {goldConverted ? (
                  <div className="convert-done">
                    {formatGold(coins * Economy.GOLD_PER_COIN)}g 전환 완료!
                  </div>
                ) : (
                  <>
                    <div className="convert-text">
                      광고를 보면 <strong>{formatGold(coins * Economy.GOLD_PER_COIN)}g</strong>으로 바꿀 수 있어요
                    </div>
                    <button className="convert-btn" onClick={handleConvertGold} disabled={adLoading}>
                      <span className="ad-badge">AD</span>
                      {adLoading ? '잠시만요...' : '광고 보고 금 받기'}
                    </button>
                  </>
                )}
              </div>
            )}

            <div className="go-btn-row">
              {remaining > 0 ? (
                <button className="go-btn primary" onClick={handleRetry}>
                  다시하기 ({remaining})
                </button>
              ) : (
                <button className="go-btn secondary" onClick={handleGoHome}>
                  홈으로
                </button>
              )}
              <button className="go-btn green" onClick={handleShare}>공유</button>
            </div>

            <div className="go-btn-row">
              <button className="go-btn blue" onClick={handleLeaderboard}>리더보드</button>
              <button className="go-btn secondary" onClick={handleGoHome}>홈</button>
            </div>
          </div>
        </div>
      )}

      {/* ===== LEADERBOARD ===== */}
      {screen === 'leaderboard' && (
        <div className="leaderboard-screen">
          <div className="lb-header">
            <button className="lb-back" onClick={handleGoHome}>‹</button>
            <h2>리더보드</h2>
            <div style={{ width: 36 }} />
          </div>

          {/* 내 정보 카드 */}
          <div className="lb-me-card">
            <div className="lb-me-top">
              {editingName ? (
                <div className="lb-name-edit">
                  <input
                    className="lb-name-input"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    maxLength={12}
                    placeholder="닉네임 입력"
                    autoFocus
                    onKeyDown={(e) => e.key === 'Enter' && handleSaveName()}
                  />
                  <button className="lb-name-save" onClick={handleSaveName}>저장</button>
                  <button className="lb-name-cancel" onClick={() => setEditingName(false)}>취소</button>
                </div>
              ) : (
                <div className="lb-me-name">
                  <span>{nickname}</span>
                  <button className="lb-edit-btn" onClick={() => { setNameInput(nickname); setEditingName(true); }}>
                    이름 변경
                  </button>
                </div>
              )}
            </div>
            {lbRank && (
              <div className="lb-me-rank">
                내 순위 <strong>{lbRank}위</strong>
              </div>
            )}
          </div>

          {lbLoading ? (
            <div className="lb-loading">불러오는 중...</div>
          ) : lbEntries.length === 0 ? (
            <div className="lb-empty">아직 기록이 없어요. 첫 번째 도전자가 되어보세요!</div>
          ) : (
            <div className="lb-list">
              {lbEntries.map((entry, i) => (
                <div key={entry.user_hash} className={`lb-row ${i < 3 ? 'lb-top' : ''}`}>
                  <div className="lb-rank">
                    {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}`}
                  </div>
                  <div className="lb-info">
                    <div className="lb-name">{entry.name}</div>
                    <div className="lb-gold">{formatGold(entry.gold_grams)}g</div>
                  </div>
                  <div className="lb-score">{entry.score}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
      {/* ===== CHECKIN ===== */}
      {screen === 'checkin' && (
        <div className="checkin-screen">
          <div className="lb-header">
            <button className="lb-back" onClick={handleGoHome}>‹</button>
            <h2>출석 체크</h2>
            <div style={{ width: 36 }} />
          </div>

          <div className="checkin-body">
            <div className="checkin-desc">출석하고 금을 받으세요</div>

            {/* 프로그레스 바 */}
            <div className="checkin-progress">
              <div className="checkin-progress-bar">
                <div
                  className="checkin-progress-fill"
                  style={{ width: `${(ecoState.checkinCount / Economy.CHECKIN_CYCLE) * 100}%` }}
                />
                <div className="checkin-milestone" style={{ left: '50%' }}>
                  <span className="checkin-milestone-dot">C</span>
                  <span className="checkin-milestone-label">14일</span>
                </div>
                <div className="checkin-milestone" style={{ left: '100%' }}>
                  <span className="checkin-milestone-dot">C</span>
                  <span className="checkin-milestone-label">28일</span>
                </div>
              </div>
            </div>

            {/* 28일 캘린더 그리드 */}
            <div className="checkin-grid">
              {Array.from({ length: 28 }, (_, i) => {
                const day = i + 1;
                const done = day <= ecoState.checkinCount;
                const isToday = day === ecoState.checkinCount + 1 && economy.canCheckin();
                return (
                  <div
                    key={day}
                    className={`checkin-day ${done ? 'done' : ''} ${isToday ? 'today' : ''}`}
                  >
                    <span className="checkin-day-num">{day}</span>
                    {!done && <span className="checkin-day-icon">🔒</span>}
                  </div>
                );
              })}
            </div>

            {/* 누적 출석 보상 */}
            <div className="checkin-rewards">
              <div className="checkin-rewards-title">누적 출석 보상</div>
              <div className="checkin-rewards-grid">
                {Object.entries(Economy.CHECKIN_MILESTONES).map(([days, gold]) => (
                  <div
                    key={days}
                    className={`checkin-reward-card ${ecoState.checkinCount >= Number(days) ? 'claimed' : ''}`}
                  >
                    <span className="checkin-reward-icon">C</span>
                    <span className="checkin-reward-gold">{goldToPoints(gold)}P</span>
                    <span className="checkin-reward-days">누적 {days}일</span>
                  </div>
                ))}
              </div>
            </div>

            {checkinMsg && <div className="withdraw-msg">{checkinMsg}</div>}

            {/* 출석 버튼 */}
            <button
              className="checkin-btn"
              onClick={handleCheckin}
              disabled={adLoading || !economy.canCheckin()}
            >
              {adLoading
                ? '잠시만요...'
                : economy.canCheckin()
                  ? '광고 보고 출석체크하기'
                  : '오늘 출석 완료!'}
            </button>

            <button className="checkin-home-btn" onClick={handleGoHome}>
              채굴하러 가기
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
