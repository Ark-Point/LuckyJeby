---
project: goldzzogi
client: internal
date: 2026-04-06
author: Jesse (with Claude Code)
type: retrospective_report
keywords: [앱인토스, 금쪼기, agentic workflow, task packet, 출시 회고]
summary: 금쪼기 앱인토스 출시 프로젝트의 후행적 Task Packet 정의, 에이전틱 워크플로우 분석, 개선 제안을 포함한 종합 보고서
---

# 금쪼기(goldzzogi) 앱인토스 출시 — 에이전틱 워크플로우 회고 보고서

---

## Part 1. Task Packet (후행적 정의)

```yaml
task_id: 2026-03-30-001
title: 앱인토스 금쪼기 게임 개발 및 출시
owner: Jesse
executor: Claude Code (AI pair programming)
type: product_development
goal: Flappy Bird류 금 수집 게임을 앱인토스(토스 미니앱)으로 개발하고 출시한다
inputs:
  - Flappy Bird 오픈소스 레퍼런스 (github.com/topics/flappy-bird-game)
  - 앱인토스 개발자 문서 (developers-apps-in-toss.toss.im)
  - 앱인토스 SDK (@apps-in-toss/web-framework 2.1.1)
  - 토스 상위 앱 UI/UX 레퍼런스 (나만의 저금통, 금모으기)
  - 토스 UX 라이팅 가이드, 미니앱 브랜딩 가이드
output_format:
  - 배포 가능한 WebView 게임 (goldzzogi.ait, 3.6MB)
  - Vercel 데모 (gold-zzogi.vercel.app)
  - 앱인토스 콘솔 등록 및 심사 통과
review_required: true (토스 심사팀 검수)
priority: high
status: completed (앱 정보 통과, 번들 심사 진행 중)

timeline:
  started: 2026-03-30
  first_submit: 2026-03-31
  rejection_1: 2026-03-31 (로고 규격)
  rejection_2: 2026-04-03 (금 사용 여부 확인)
  approved: 2026-04-05 (앱 정보 통과)

metrics:
  total_code_lines: 2,171
  core_files: 6
  bundle_size: 3.6MB
  vercel_deployments: 7
  rejections: 2
  dev_time_hours: ~4
  calendar_days_to_approval: 6
```

---

## Part 2. 에이전틱 워크플로우 분석

### 2.1 실제 발생한 워크플로우 매핑

이 프로젝트에서 실제 일어난 작업을 AI Native Workflow의 5단계에 매핑하면:

#### Step 1. Capture (입력 수집) — 13:47~14:20 / 약 30분

| 실제 작업 | Workflow 역할 | 수행자 |
|---|---|---|
| 유저가 3개 URL 제공 (오픈소스, 개발가이드, API문서) | Input → Capture | 사람 |
| WebFetch로 3개 문서 동시 크롤링 | Research Agent | AI |
| SDK node_modules에서 .d.ts 타입 직접 분석 | Research Agent | AI |
| 게임센터/리더보드/광고 SDK 타입 확인 | Research Agent | AI |

**산출물**: 플랫폼 제약사항 파악, SDK API 목록, 게임 엔진 레퍼런스 코드

**관찰**:
- 문서 URL이 불규칙해 404가 다수 발생 (10+ 요청 중 4건 404)
- **SDK의 `.d.ts` 파일을 직접 읽는 것이 공식 문서보다 정확**했음
- 이 단계에서의 비효율이 전체 일정에 영향은 적었지만, 표준화되면 5분으로 단축 가능

#### Step 2. Structuring (구조화) — 자동 수행 / 약 5분

| 실제 작업 | Workflow 역할 | 수행자 |
|---|---|---|
| 프로젝트 구조 설계 (src/game/ 분리) | Structuring Agent | AI |
| granite.config.ts 설정 | Structuring Agent | AI |
| 기술 스택 결정 (Vite + React + Canvas) | Structuring Agent | AI + 사람 |

**산출물**: 프로젝트 스캐폴딩, 파일 구조, 설정 파일

**관찰**: 이 단계는 매우 빠르게 진행됨. `npm create vite` + `npm install @apps-in-toss/web-framework`로 스캐폴딩이 5분 내 완료.

#### Step 3. Production (생산) — 14:40~17:04 / 약 150분

| 실제 작업 | Workflow 역할 | 수행자 | 소요 |
|---|---|---|---|
| v1: Flappy Bird 기본 구현 | Drafting Agent | AI | 50분 |
| v2: 금쪼기 리디자인 (캐릭터, 코인, 테마) | Drafting Agent | AI + 사람(방향) | 40분 |
| v3: 경제 시스템, 광고 전환 | Drafting Agent | AI + 사람(기획) | 35분 |
| v4: 토스 스타일 UI 전면 개편 | Drafting Agent | AI + 사람(레퍼런스) | 15분 |
| v5: UX 다듬기, 폰트, 아이콘 | Drafting Agent | AI + 사람(피드백) | 10분 |

**산출물**: 6개 핵심 파일 (2,171줄), 7회 Vercel 배포

**관찰**:
- **가장 시간이 많이 소요된 구간** (전체의 62%)
- UI/UX 리디자인이 3회 발생 → 처음부터 레퍼런스를 확보했으면 1회로 줄일 수 있었음
- 사람의 역할은 "방향 지시 + 피드백"이었고, 실제 코드 생성은 AI가 수행
- **Production의 반복 원인**: 레퍼런스 부재 → 디자인 방향 불확실 → 리디자인 반복

#### Step 4. Validation (검증) — 3월 31일 ~ 4월 5일 / 6일

| 실제 작업 | Workflow 역할 | 수행자 | 결과 |
|---|---|---|---|
| tsc 타입 체크 | Validation Agent (자동) | AI | 매 배포 전 수행 |
| Vercel 빌드 검증 | Validation Agent (자동) | CI | 1회 실패 (미사용 변수) |
| 토스 심사 1차 | Validation (외부) | 토스 심사팀 | 반려 (로고 규격) |
| 토스 심사 2차 | Validation (외부) | 토스 심사팀 | 반려 (금 사용 여부) |
| 토스 심사 3차 | Validation (외부) | 토스 심사팀 | 통과 |

**관찰**:
- **코드 검증은 빠르고 자동화 되어있었음** (tsc + Vercel CI)
- **심사 반려가 가장 큰 일정 지연 요인** (개발 4시간 vs 심사 6일)
- 두 번의 반려는 모두 **사전에 체크리스트로 방지 가능**했음
- Review Agent / QA Agent가 제출 전 브랜딩 가이드 + 출시 가이드를 대조했다면 반려 0회 가능

#### Step 5. Archive (아카이브) — 4월 6일

| 실제 작업 | Workflow 역할 | 수행자 |
|---|---|---|
| 출시 회고 문서 작성 | Archive | AI + 사람 |
| 반려 사유 및 교훈 기록 | Archive | AI |
| 스캐폴딩 템플릿 정리 | Archive (재사용화) | AI |

**관찰**: 이 보고서 자체가 Archive 단계. 향후 앱인토스 프로젝트에서 재사용 가능한 형태로 남김.

---

### 2.2 시간 분배 분석

```
전체 타임라인: 3/30 13:47 ~ 4/5 (앱 정보 통과)
├─ Day 1 (3/30): 개발 ████████████████████ 4시간
│  ├─ Capture (리서치)    ███░░░░░░░░░░░░░░░░░  30분 (13%)
│  ├─ Structuring         █░░░░░░░░░░░░░░░░░░░   5분  (2%)
│  ├─ Production          ██████████░░░░░░░░░░ 150분 (62%)
│  │  ├─ 게임 엔진         ████░░░░░░           60분
│  │  ├─ UI/UX (3회 반복)  █████░░░░░           70분  ← 최대 비효율
│  │  └─ 경제/SDK 연동     ██░░░░░░░░           20분
│  ├─ Validation (로컬)   ██░░░░░░░░░░░░░░░░░░  30분 (13%)
│  └─ 배포/빌드           ██░░░░░░░░░░░░░░░░░░  25분 (10%)
│
├─ Day 2 (3/31): 심사 제출 → 반려 (로고 규격)
├─ Day 5 (4/3):  재제출 → 반려 (금 사용 여부)
├─ Day 7 (4/5):  재제출 → 통과
│
└─ 총 경과: 개발 4시간 + 심사 대기 5.5일
```

### 2.3 Deterministic vs Agentic 구간 분석

| 구간 | 실제 처리 방식 | 이상적 구분 | 비고 |
|---|---|---|---|
| 프로젝트 스캐폴딩 | **Deterministic** ✅ | Deterministic | `npm create vite` + `ait init`으로 고정 |
| SDK 문서 리서치 | Agentic | **Deterministic** 가능 | SDK .d.ts 파싱을 자동화하면 매번 안 해도 됨 |
| 게임 엔진 개발 | Agentic ✅ | Agentic | 매 게임마다 다름, 유연성 필요 |
| UI/UX 디자인 | Agentic (비효율) | **Semi-deterministic** | 토스 디자인 템플릿을 사전 확보하면 반복 줄임 |
| 경제 시스템 | Agentic ✅ | Agentic | 기획 의존적 |
| SDK 연동 래퍼 | Agentic | **Deterministic** 가능 | `useTossSDK.ts`는 그대로 재사용 가능 |
| 타입 체크 & 빌드 | **Deterministic** ✅ | Deterministic | `tsc -b && ait build` |
| 심사 제출 전 체크 | **미수행** ❌ | Deterministic | 체크리스트 자동 검증 가능했음 |
| Vercel 배포 | **Deterministic** ✅ | Deterministic | `vercel --prod --yes` |

---

## Part 3. 개선 제안 — 다음 앱인토스 프로젝트를 위한 액션

### 3.1 즉시 적용 가능 (Phase 1)

#### A. 심사 반려 방지 — Pre-submit Validation Agent

반려 2회는 모두 기계적으로 방지 가능했음.

```yaml
pre_submit_checklist:
  logo:
    - 600x600px 정사각형인가
    - 투명 배경이 아닌가
    - 라이트/다크 모드에서 모두 보이는가
  description:
    - "실제 금", "현금", "인출" 등 오해 소지 문구가 없는가
    - "게임 내 가상 재화"임이 명시되어 있는가
  brand:
    - 한글 브랜드명을 사용하는가
    - appName과 콘솔 등록명이 일치하는가
  config:
    - granite.config.ts에 permissions 필드가 있는가
    - outdir과 빌드 결과물 경로가 일치하는가
  bundle:
    - 압축 해제 기준 100MB 이하인가
  screenshots:
    - 세로형 636x1048 최소 3장 있는가
    - 가로형 1504x741 최소 1장 있는가
```

**구현 방안**: 이 체크리스트를 `ait build` 후 자동 실행되는 스크립트로 만들거나, Claude Code의 hook으로 등록.

#### B. 디자인 레퍼런스 사전 확보

UI/UX 리디자인 3회의 근본 원인: 토스 앱 레퍼런스를 개발 중간에 확인함.

```
개선 후 흐름:
1. 토스 상위 앱 3개 스크린샷 수집 (5분)
2. 디자인 방향 확정 (라이트/다크, 카드 스타일 등) (10분)
3. 개발 시작 → 리디자인 0회
```

**예상 절감**: UI/UX 작업 70분 → 20분 (50분 절감)

#### C. SDK 래퍼 템플릿화

`useTossSDK.ts`는 모든 앱인토스 프로젝트에서 그대로 재사용 가능.

```
재사용 가능 모듈:
├── useTossSDK.ts      — 햅틱, 리더보드, 광고, Storage, 공유 래퍼
├── economy.ts         — 일일 횟수 제한, 광고 보상, 코인→금 전환
├── granite.config.ts  — WebView 게임 기본 설정
├── index.css          — Pretendard + 모바일 터치 최적화
└── index.html         — viewport, theme-color 메타태그
```

이를 GitHub 템플릿 레포로 만들면 다음 프로젝트는 스캐폴딩 5분 이내.

### 3.2 단기 적용 (Phase 2)

#### D. Background Research Agent

매번 WebFetch로 문서를 크롤링하는 대신, 앱인토스 개발자 문서를 사전에 구조화해두면 Research 시간을 30분 → 2분으로 단축.

```yaml
사전 구조화 대상:
  - SDK 전체 API 목록 + 파라미터 (.d.ts 기반)
  - 출시 체크리스트 (브랜딩 + 기술 + 심사)
  - 디자인 가이드 요약 (TDS, UX 라이팅)
  - 심사 반려 사례 DB (사유 + 해결법)
저장 형식: markdown + yaml (machine-readable)
저장 위치: GitHub repo /references/apps-in-toss/
```

#### E. 심사 반려 사례 아카이브

```yaml
rejection_log:
  - id: REJ-001
    date: 2026-03-31
    reason: 로고 규격 미충족
    detail: 투명 배경 로고 제출. 600x600 꽉 찬 사각형 필요
    fix: 배경색 있는 사각형 로고로 교체
    prevention: pre_submit_checklist.logo 항목 추가

  - id: REJ-002
    date: 2026-04-03
    reason: 실제 금 사용 여부 확인
    detail: 앱 설명에 "금 전환", "토스 포인트 교환" 문구
    fix: "게임 내 가상 금화" 명시, 오해 소지 문구 수정
    prevention: pre_submit_checklist.description 항목 추가
```

이 로그가 쌓이면 향후 심사 반려율을 0에 가깝게 만들 수 있음.

### 3.3 중기 적용 (Phase 3)

#### F. 앱인토스 출시 자동화 파이프라인

```
[기획 확정]
  → [스캐폴딩] (템플릿 레포 clone, 5분, deterministic)
  → [개발] (agentic, 게임 로직 + UI)
  → [Pre-submit 자동 검증] (deterministic)
  → [ait build + deploy] (deterministic)
  → [심사 제출] (사람 승인 후 자동)
  → [반려 시 자동 사유 분석 + 수정 제안] (agentic)
  → [재제출]
  → [통과 → 출시]
```

---

## Part 4. 핵심 수치 요약

| 지표 | 값 | 비고 |
|---|---|---|
| 총 개발 시간 | ~4시간 | Day 1에 전부 완료 |
| 총 출시 소요 | 6일 | 심사 대기가 지배적 |
| 코드 총량 | 2,171줄 | 이미지 에셋 0개 (순수 Canvas) |
| 번들 크기 | 3.6MB | 100MB 제한 대비 3.6% |
| Vercel 배포 횟수 | 7회 | 평균 34분 간격 |
| 심사 반려 | 2회 | 모두 사전 방지 가능했음 |
| UI 리디자인 | 3회 | 레퍼런스 사전 확보로 0회 가능 |
| 재사용 가능 코드 | ~450줄 (21%) | useTossSDK + economy + config + CSS |

---

## Part 5. 결론

### 잘 된 점
1. **개발 속도**: 4시간 만에 풀 기능 게임 + 경제 시스템 + SDK 연동 완료
2. **Graceful degradation 패턴**: 토스 밖에서도 독립 테스트 가능하게 설계해 개발 속도 향상
3. **반복 배포**: 7회 배포를 통해 피드백 루프가 빠르게 작동

### 아쉬운 점
1. **레퍼런스 후행 확보**: 토스 앱 UI를 개발 중간에 참고해 리디자인 3회 발생 (70분 낭비)
2. **심사 기준 미숙지**: 브랜딩 가이드를 사전에 읽지 않아 반려 2회 (5일 지연)
3. **SDK 문서 의존**: 공식 문서 404가 빈번, .d.ts 직접 분석에 의존

### 다음 프로젝트에 적용할 것
1. **시작 전** — 토스 상위 앱 스크린샷 3개 + 브랜딩/출시 가이드 먼저 읽기
2. **개발 중** — 템플릿 레포에서 시작 (useTossSDK + economy + config)
3. **제출 전** — Pre-submit 체크리스트 자동 실행
4. **제출 후** — 반려 사유 아카이브에 기록

> **한 줄 요약**: 코드를 짜는 시간(4시간)보다 방향을 잡는 시간(리디자인 70분)과 외부 검증 대기(심사 6일)가 더 큰 병목이었다. 다음에는 "시작 전 30분 리서치"로 리디자인과 반려를 0에 가깝게 줄일 수 있다.
