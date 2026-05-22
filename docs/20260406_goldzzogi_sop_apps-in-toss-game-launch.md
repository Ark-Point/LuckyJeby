---
project: apps-in-toss-game
client: internal
date: 2026-04-06
author: Jesse
type: sop
keywords: [앱인토스, 미니앱, 게임 출시, SOP, agentic workflow]
summary: 금쪼기 프로젝트에서 도출한 앱인토스 WebView 게임 출시 표준 운영 절차. 에이전틱 워크플로우 5단계에 맞춰 구성.
---

# SOP: 앱인토스 WebView 게임 출시

> 이 SOP는 금쪼기(goldzzogi) 프로젝트의 실제 개발·심사·출시 경험에서 후행적으로 도출되었다.
> 에이전틱 워크플로우의 5단계(Capture → Structuring → Production → Validation → Archive)에 맞춰 구성한다.

---

## 0. 사전 준비 (One-time Setup)

최초 1회만 수행. 이후 프로젝트에서는 생략.

| # | 항목 | 담당 | 산출물 |
|---|---|---|---|
| 0-1 | 앱인토스 콘솔 계정 생성 | 사람 | console.apps-in-toss.toss.im 접속 가능 |
| 0-2 | 워크스페이스 생성 | 사람 | 워크스페이스 ID |
| 0-3 | 샌드박스 앱 설치 (iOS/Android) | 사람 | 디바이스에 샌드박스 앱 |
| 0-4 | 템플릿 레포 클론 가능 여부 확인 | 사람 | useTossSDK.ts, economy.ts, config 등 |

---

## Step 1. Capture — 입력 수집 및 기획 확정

**목적**: 만들 게임의 방향, 레퍼런스, 제약 조건을 수집하여 기계가 읽을 수 있는 형태로 정리한다.

**Deterministic 구간** (고정 규칙)

| # | 항목 | 담당 | 소요 | 산출물 |
|---|---|---|---|---|
| 1-1 | 토스 상위 앱 3개 스크린샷 수집 | 사람 | 5분 | `/references/screenshots/` |
| 1-2 | 앱인토스 브랜딩 가이드 확인 | 사람/AI | 5분 | 로고 규격, 네이밍 규칙 메모 |
| 1-3 | 앱인토스 출시 체크리스트 확인 | AI | 5분 | `checklist.yaml` |

**Agentic 구간** (유연하게 처리)

| # | 항목 | 담당 | 소요 | 산출물 |
|---|---|---|---|---|
| 1-4 | 게임 컨셉 정의 (장르, 테마, 수익 모델) | 사람 | 10분 | 구두 또는 메시지 |
| 1-5 | 오픈소스/레퍼런스 게임 조사 | AI (Research Agent) | 10분 | `research_summary.md` |
| 1-6 | SDK 사용 가능 기능 파악 | AI (Research Agent) | 10분 | SDK API 목록 |

**Step 1 산출물**

```yaml
# task_brief.yaml
app_name: goldzzogi
display_name: 금쪼기
category: 게임 > 액션
concept: 금덩이 캐릭터가 날면서 금화를 수집하는 Flappy Bird류 게임
monetization: 보상형 광고 (금화→금 전환, 추가 시도 횟수)
design_reference:
  - 나만의 저금통 (라이트 톤, 카드 UI, 상태 알약)
  - 금모으기 (웜톤 배경, AD 뱃지, 하단 전환 카드)
tech_stack: Vite + React 19 + TypeScript + HTML5 Canvas
sdk_features:
  - generateHapticFeedback
  - submitGameCenterLeaderBoardScore
  - openGameCenterLeaderboard
  - showFullScreenAd (REWARDED)
  - Storage
  - share
  - setScreenAwakeMode
```

**게이트**: task_brief.yaml이 작성되고 사람이 컨셉을 승인하면 Step 2로 진행.

**교훈 (금쪼기에서)**: 이 단계를 건너뛰고 바로 개발에 들어가면 UI 리디자인이 반복된다. 금쪼기는 레퍼런스 없이 시작해서 다크 테마 → 라이트 테마로 전면 교체하는 데 70분을 소모했다.

---

## Step 2. Structuring — 프로젝트 구조화 및 스캐폴딩

**목적**: 코드를 한 줄도 안 쓴 상태에서, 프로젝트 뼈대와 설정을 완료한다.

**Deterministic 구간** (전부 고정 — 자동화 대상)

| # | 명령어 / 작업 | 소요 | 비고 |
|---|---|---|---|
| 2-1 | `npm create vite@latest {앱이름} -- --template react-ts` | 30초 | |
| 2-2 | `cd {앱이름} && npm install` | 10초 | |
| 2-3 | `npm install @apps-in-toss/web-framework` | 30초 | |
| 2-4 | 템플릿 파일 복사 | 1분 | 아래 참조 |
| 2-5 | `granite.config.ts` 작성 | 1분 | appName, brand 수정 |
| 2-6 | `index.html` 모바일 메타태그 적용 | 30초 | |

**템플릿 파일 (재사용)**

```
복사 대상 (템플릿 레포에서):
├── src/index.css           — Pretendard 폰트 + 터치 최적화 + 금화 아이콘
├── src/game/useTossSDK.ts  — SDK 래퍼 (graceful degradation)
├── src/game/economy.ts     — 일일 횟수 + 광고 보상 경제 시스템
├── granite.config.ts       — WebView 게임 기본 설정 (permissions 포함!)
└── index.html              — viewport, theme-color
```

**Step 2 산출물**: `npm run dev`로 로컬 서버가 뜨는 빈 프로젝트

**소요 시간**: 5분 이내 (전부 deterministic)

**교훈 (금쪼기에서)**: `granite.config.ts`에 `permissions: []`를 빠뜨려서 `ait build` 실패. 에러 메시지가 불친절해서 원인 파악에 시간 소모. 템플릿에 미리 포함시켜 방지.

---

## Step 3. Production — 게임 개발

**목적**: 실제 게임 로직, UI, 경제 시스템을 구현한다.

**Agentic 구간** (게임마다 다름 — AI가 유연하게 수행)

| # | 작업 | 담당 | 예상 소요 | 산출물 |
|---|---|---|---|---|
| 3-1 | 게임 엔진 구현 (Canvas 렌더링, 물리, 충돌) | AI (Drafting Agent) | 60분 | `src/game/engine.ts` |
| 3-2 | 메인 컴포넌트 (화면 전환, 상태 관리) | AI (Drafting Agent) | 30분 | `src/App.tsx` |
| 3-3 | UI 스타일 (레퍼런스 기반) | AI (Drafting Agent) | 20분 | `src/App.css` |
| 3-4 | 경제 시스템 커스터마이징 | AI + 사람 | 15분 | `economy.ts` 수정 |
| 3-5 | SDK 연동 커스터마이징 | AI | 10분 | `useTossSDK.ts` 수정 |

**중간 검증 (매 기능 완료 시)**

```bash
npx tsc --noEmit           # 타입 체크
npm run dev                # 로컬에서 눈으로 확인
vercel --prod --yes        # 모바일에서 확인 (선택)
```

**사람의 역할**: 방향 지시, 레퍼런스 제공, 완성물 피드백. 코드는 AI가 작성.

**Step 3 산출물**: 로컬에서 플레이 가능한 게임, Vercel 데모 URL

**교훈 (금쪼기에서)**:
- 게임 엔진(engine.ts)이 746줄로 가장 큰 파일. 이미지 에셋 없이 Canvas 드로잉으로 했더니 코드량이 많아졌지만 번들은 3.6MB로 가벼움.
- `showFullScreenAd`의 타입이 문서와 달랐음 (options에 `type` 아닌 `adGroupId`, 이벤트 `'REWARDED'` 아닌 `'userEarnedReward'`). SDK `.d.ts`를 직접 읽어서 해결.
- 터치 이벤트 충돌: `touch-action: none`은 canvas에만, 오버레이 버튼에는 `touch-action: auto` 필수.

---

## Step 4. Validation — 검증 및 심사

### 4-A. 내부 검증 (Deterministic — 자동화 대상)

**제출 전 반드시 수행. 이 단계를 건너뛰면 반려된다.**

```yaml
# pre_submit_checklist.yaml

logo:
  - [ ] 600×600px 정사각형
  - [ ] 투명 배경 아님 (꽉 찬 사각형)
  - [ ] 라이트/다크 모드 모두 대응
  - [ ] 모서리 둥근 형태 아님

brand:
  - [ ] 한글 브랜드명 사용 (예: "금쪼기" O, "GoldZzogi" X)
  - [ ] appName(config) = 콘솔 등록명 일치

description:
  - [ ] "실제 금", "현금", "인출" 등 오해 문구 없음
  - [ ] "게임 내 가상 재화"임 명시
  - [ ] 해요체 사용 (토스 UX 라이팅 가이드)

screenshots:
  - [ ] 세로형 636×1048px 최소 3장
  - [ ] 가로형 1504×741px 최소 1장

config:
  - [ ] granite.config.ts에 permissions 필드 존재
  - [ ] appName이 영문 소문자 + 숫자만 사용
  - [ ] outdir과 빌드 결과물 경로 일치

bundle:
  - [ ] `npx ait build` 성공
  - [ ] .ait 파일 100MB 미만

technical:
  - [ ] `npx tsc -b` 에러 없음
  - [ ] HTTPS 환경에서 동작 확인
  - [ ] CORS: https://{appName}.apps.tossmini.com 등록
```

### 4-B. 빌드 및 제출 (Deterministic)

```bash
# 1. 빌드
npx ait build
# → goldzzogi.ait 생성 확인

# 2-A. 콘솔에서 수동 업로드
# console.apps-in-toss.toss.im → 앱 출시 → 번들 업로드

# 2-B. CLI로 자동 업로드 (CI/CD)
npx ait deploy --api-key {API키}
```

### 4-C. 토스 심사 (외부 — 통제 불가)

| 항목 | 내용 |
|---|---|
| 심사 소요 | 영업일 기준 최대 3일 |
| 심사 대상 | 앱 정보(메타데이터) + 번들(코드) 별도 |
| 반려 시 | 콘솔에서 반려 사유 확인 → 수정 → 재제출 |
| 최소 테스트 | 제출 전 1회 이상 QR 테스트 완료 필수 |

### 4-D. 반려 대응 프로세스

```
[반려 알림 수신]
  → 콘솔에서 반려 사유 확인
  → rejection_log.yaml에 기록 (사유 + 날짜 + 해결법)
  → 수정 사항 반영
  → pre_submit_checklist 재실행
  → 재제출
```

```yaml
# rejection_log.yaml (축적용)
- id: REJ-001
  date: 2026-03-31
  reason: 로고 규격 미충족
  detail: 투명 배경 로고 제출
  fix: 배경색 있는 600x600 사각형으로 교체
  prevention: pre_submit_checklist.logo 항목으로 방지

- id: REJ-002
  date: 2026-04-03
  reason: 실제 금 사용 여부 확인 요청
  detail: 앱 설명에 "금 전환", "토스 포인트 교환" 문구
  fix: "게임 내 가상 금화" 명시, 오해 소지 문구 수정
  prevention: pre_submit_checklist.description 항목으로 방지
```

**교훈**: 반려 로그를 쌓으면 조직 전체의 심사 통과율이 올라간다. 개인의 기억이 아니라 기계가 읽을 수 있는 형태로 남겨야 한다.

---

## Step 5. Archive — 아카이브 및 재사용화

**목적**: 이번 프로젝트의 결과물, 과정, 교훈을 다음 프로젝트에서 재사용 가능한 형태로 저장한다.

| # | 항목 | 담당 | 산출물 |
|---|---|---|---|
| 5-1 | 프로젝트 summary 문서 작성 | AI + 사람 | `00_summary/project_summary.md` |
| 5-2 | 반려 로그 업데이트 | AI | `rejection_log.yaml` |
| 5-3 | 재사용 코드 템플릿 레포 업데이트 | AI | 템플릿 레포 커밋 |
| 5-4 | 시간/리소스 분석 보고서 | AI | `retrospective_report.md` |
| 5-5 | SOP 개선점 반영 | 사람 | 이 문서 업데이트 |

**저장 위치 (저장 구조 v0.1 기준)**

```
GitHub (운영체제):
├── templates/apps-in-toss-game/    — 스캐폴딩 템플릿
├── references/apps-in-toss/        — SDK 요약, 체크리스트, 반려 DB
└── sop/                            — 이 문서

Google Drive (최종 문서함):
├── {프로젝트}/00_summary/          — 프로젝트 요약
├── {프로젝트}/01_output/           — 스크린샷, .ait 파일
└── {프로젝트}/02_logs/             — 회고, 타임라인

DB (기억 인덱스) — 추후:
└── rejection_log, task_packets, metrics
```

---

## 부록 A. 전체 흐름 한눈에 보기

```
[Step 1. Capture] 30분
│ 레퍼런스 수집, 컨셉 확정, SDK 조사
│ 산출물: task_brief.yaml
│
▼ 게이트: 사람이 컨셉 승인
│
[Step 2. Structuring] 5분
│ 스캐폴딩, 템플릿 복사, config 작성
│ 산출물: npm run dev 가능한 빈 프로젝트
│
▼ 자동 진행
│
[Step 3. Production] 2~3시간
│ 게임 엔진, UI, 경제 시스템
│ 중간마다 tsc + 로컬 테스트
│ 산출물: 플레이 가능한 게임 + Vercel 데모
│
▼ 자동 진행
│
[Step 4. Validation]
│ 4-A. pre_submit_checklist 실행 (10분, deterministic)
│ 4-B. ait build + 콘솔 업로드 (5분)
│ 4-C. 토스 심사 대기 (1~3 영업일)
│ 4-D. 반려 시 → 수정 → 재제출
│ 산출물: 심사 통과
│
▼ 통과 시
│
[Step 5. Archive] 30분
│ summary, 반려 로그, 템플릿 업데이트, 회고
│ 산출물: 재사용 가능한 자산
│
▼
[출시 완료]
```

## 부록 B. 예상 소요 시간 (2번째 프로젝트부터)

| 단계 | 첫 프로젝트 (금쪼기) | 2번째 프로젝트 (예상) | 절감 |
|---|---|---|---|
| Capture | 30분 | 15분 | 레퍼런스 DB 활용 |
| Structuring | 5분 | 3분 | 템플릿 레포 |
| Production | 150분 | 90분 | 리디자인 0회 |
| Validation (내부) | 30분 | 10분 | 체크리스트 자동화 |
| Validation (심사) | 6일 (반려 2회) | 3일 (반려 0회) | 반려 DB |
| Archive | 30분 | 20분 | 템플릿화 |
| **합계** | **4시간 + 6일** | **~2.5시간 + 3일** | **~40% 단축** |

## 부록 C. 샌드박스 테스트 절차

```
1. 로컬 서버 실행
   $ npm run dev

2. Mac IP 확인
   $ ipconfig getifaddr en0  → 예: 192.168.6.160

3. 샌드박스 앱에서:
   - 비즈니스 계정 로그인
   - 워크스페이스 → 앱 선택
   - 웹 서버 URL: 192.168.6.160:5173
   - 스킴 입력: intoss://{appName}

4. Android 추가 설정:
   $ adb reverse tcp:5173 tcp:5173
   $ adb reverse tcp:8081 tcp:8081

5. 테스트 가능: 게임 로직, 리더보드, 햅틱, Storage
   테스트 불가: 광고(AD), 공유 리워드, 분석
```

## 부록 D. 광고 연동 절차

```
1. 콘솔에서 앱 출시 (테스트라도 번들 업로드 필요)
2. 콘솔 → 인앱 광고 → 광고 그룹 생성 → adGroupId 획득
3. useTossSDK.ts의 showRewardAd('여기에-adGroupId') 교체
4. ait build → 재업로드
5. 토스앱 QR 테스트에서만 광고 동작 확인 가능 (샌드박스 불가)
```
