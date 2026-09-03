<div align="center">

# 🍦 ICECREAM QUEST

### 점심 가위바위보 내기 기록을 자연어로 입력하고, 결과와 결제 통계를 관리하는 AI 기록 대시보드

**Natural Language Input · Gemini Parsing · Supabase · Statistics Dashboard**

[![Demo](https://img.shields.io/badge/Demo-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://kb-7-icecream-bet.vercel.app)
![Next.js](https://img.shields.io/badge/Next.js-16.2-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19.2-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Gemini](https://img.shields.io/badge/Gemini-API-8E75B2?style=for-the-badge&logo=googlegemini&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-2.x-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white)

<br />

`Toy Project` · `Next.js App Router` · `AI Structured Parsing` · `Pixel RPG UI`

</div>

---

## Overview

**ICECREAM QUEST**는 점심시간 가위바위보 내기 결과를 매번 수기로 정리하는 대신, 자연어 한 문장으로 빠르게 기록하고 누적 결과를 확인하기 위해 만든 기록 웹앱입니다.

사용자가 다음처럼 입력하면,

```text
오늘 홍상우랑 이민호가 내기했고 홍상우가 투게더 4000원 냈어
```

서버에서 Gemini가 문장을 구조화된 데이터로 변환하고, 클라이언트에서 결과를 검증·정규화한 뒤 입력 폼에 채워줍니다. 사용자는 최종 내용을 확인한 후 저장하고, 기록은 Supabase와 연결되며 DB를 사용할 수 없는 환경에서는 `localStorage`를 fallback 저장소로 사용합니다.

```mermaid
flowchart LR
    A[자연어 입력] --> B[Next.js API Route]
    B --> C[Gemini]
    C --> D[JSON 응답]
    D --> E[Zod Schema Validation]
    E --> F[참가자 / 날짜 정규화]
    F --> G[Record Form 확인]
    G --> H[Supabase 저장]
    H --> I[통계 Dashboard]

    C -. 실패 .-> J[Rule-based Fallback Parse]
    J --> F

    H -. DB 사용 불가 .-> K[localStorage Fallback]
```

---

## At a Glance

| | |
| --- | --- |
| **Product** | 점심 가위바위보 내기 기록 및 통계 대시보드 |
| **Input UX** | 자연어 입력 → AI 파싱 → 폼 확인 → 저장 |
| **AI** | Gemini API 기반 한국어 기록 구조화 |
| **Validation** | Zod 기반 모델 출력 Schema 검증 |
| **Normalization** | 상대 날짜 및 참가자 이름을 앱의 Canonical Data로 정규화 |
| **Fallback** | AI 실패 시 규칙 기반 Parser, DB 실패 시 localStorage 사용 |
| **Persistence** | Next.js Server Route → Supabase |
| **Dashboard** | 승리 / 패배 / 결제 횟수 / 누적 결제 금액 집계 |
| **UI** | Pixel RPG 콘셉트의 기록·통계 화면 |

---

## Core Experience

### 🤖 자연어로 내기 기록 입력

기존 폼을 처음부터 모두 채우는 대신, 실제 대화처럼 기록을 입력할 수 있도록 자연어 입력을 메인 진입점으로 구성했습니다.

```text
자연어 입력
   ↓
Gemini 구조화
   ↓
Parsed Draft
   ↓
입력 모달 자동 오픈
   ↓
사용자 확인 / 수정
   ↓
저장
```

AI가 작성한 값은 바로 저장하지 않고 **Record Form을 거쳐 사용자가 최종 확인**하도록 했습니다.

### 🧩 단계형 Record Form

수동 입력이나 AI 결과 수정은 3단계 Form에서 처리합니다.

1. 참가자 선정
2. 결제자(후원자) 선정
3. 구매 항목·금액·날짜 입력

저장 전 다음 조건을 확인합니다.

- 참가자 2명 이상
- 결제자가 참가자 목록에 포함되는지 확인
- 구매 항목 입력 여부
- 금액이 0보다 큰지 확인
- 날짜 입력 여부

### 📊 누적 통계 Dashboard

저장된 기록은 별도 계산 유틸에서 집계해 사용자별 결과를 표시합니다.

- 전체 내기 횟수
- 전체 누적 결제 금액
- 개인별 승리 횟수
- 개인별 패배 횟수
- 개인별 결제 횟수
- 개인별 누적 결제 금액
- 승리 / 패배 / 금액 / 이름 기준 정렬

### 🔎 기록 탐색

최근 기록과 전체 기록을 분리해 보여주며 참가자와 검색어를 기준으로 필요한 기록을 다시 찾을 수 있습니다.

---

## AI Parsing Pipeline

### 1. Server-side Gemini 호출

Gemini API Key가 브라우저에 노출되지 않도록 AI 호출은 Next.js Server Route에서 수행합니다.

```text
Client
  ↓ POST /api/parse-record
Next.js Server
  ↓
Gemini API
```

기본 모델은 `gemini-2.5-flash-lite`이며 환경 변수로 모델을 변경할 수 있습니다.

모델에는 단순 자유 형식 답변이 아니라 다음 구조를 반환하도록 요청합니다.

```text
date
players
winner
loser / payer
item
amount
memo
missingFields
followupQuestion
```

`responseMimeType: application/json`, 낮은 `temperature`를 사용해 기록 파싱 목적에 맞게 출력 변동성을 줄였습니다.

---

## AI Output Boundary

LLM이 JSON을 반환하더라도 바로 UI 상태로 사용하지 않습니다.

```mermaid
flowchart LR
    A[Gemini Raw Output] --> B[JSON Object Extract]
    B --> C[JSON.parse]
    C --> D[Zod safeParse]
    D --> E[Draft Normalize]
    E --> F[UI Record Form]
```

### Zod Schema Validation

`parseModelOutput.js`에서 모델 응답을 `Zod` Schema로 검증합니다.

Schema와 맞지 않거나 JSON Parsing에 실패하면 해당 AI 응답을 사용하지 않고 fallback Parser로 전환합니다.

### 참가자 이름 정규화

자연어에서는 사용자가 전체 이름 대신 이름만 입력할 수 있습니다.

```text
"상우" → "홍상우"
"민호" → "이민호"
```

등록된 참가자 중 suffix가 유일하게 일치하는 경우 Canonical Name으로 변환하고, 후보가 여러 명이면 임의로 결정하지 않고 사용자가 직접 수정하도록 둡니다.

### 상대 날짜 보정

`오늘`, `어제`, `그제 / 그저께` 표현은 현재 날짜를 기준으로 직접 계산해 Gemini 결과보다 우선 적용합니다.

```text
오늘      → YYYY-MM-DD
어제      → today - 1
그저께    → today - 2
```

LLM에만 날짜 해석을 맡기지 않고 deterministic rule을 함께 적용합니다.

---

## Graceful Fallback

이 프로젝트에서는 외부 서비스 실패가 전체 기록 기능의 실패로 이어지지 않도록 두 단계 fallback을 둡니다.

### AI Fallback

다음 상황에서는 `fallbackParse()`가 입력 문장에서 확인 가능한 값만 추출합니다.

- Gemini API Key 미설정
- API 호출 실패
- Rate Limit / Quota 초과
- 빈 응답
- JSON Parsing 실패
- Schema Validation 실패
- Network Error

현재 fallback Parser는 상대 날짜와 `원` 단위 금액 등을 규칙 기반으로 추출하고, 부족한 정보는 사용자가 Form에서 채웁니다.

### Storage Fallback

기본 저장 흐름은 다음과 같습니다.

```text
Record
  ↓
POST /api/records
  ↓
Supabase
```

Supabase 설정이 없거나 DB 호출에 실패하면 동일한 Record Model을 브라우저 `localStorage`에 저장합니다.

또한 삭제 요청은 UI에서 먼저 반영한 뒤 DB 삭제가 실제로 실패한 경우 기존 목록을 복원하는 방식으로 처리합니다.

---

## Persistence Architecture

Supabase의 `service role key`를 Client Bundle에 포함하지 않고 Server Route에서만 사용합니다.

```mermaid
flowchart LR
    CLIENT[Browser] --> API[Next.js /api/records]
    API --> SUPA[Supabase records]

    CLIENT -. API / DB 실패 .-> LOCAL[localStorage]
```

Server Route에서는 DB Row와 Frontend Record Model 사이의 naming 차이를 변환합니다.

```text
createdAt  ↔ created_at
payer      ↔ payer / loser fallback
amount     ↔ Number
```

---

## Implementation Highlights

### 1. 확률적 AI 출력과 UI 사이에 검증 경계 구성

Gemini 결과를 바로 화면에 바인딩하지 않고,

```text
LLM Response
→ JSON 추출
→ Zod 검증
→ 참가자 이름 정규화
→ 상대 날짜 보정
→ Record Draft
→ 사용자 확인
```

단계를 거치도록 구성했습니다.

이를 통해 AI가 예상과 다른 응답을 반환했을 때도 기록 UI가 직접 영향을 받지 않도록 했습니다.

### 2. AI가 실패해도 수동 기록 흐름 유지

AI는 기록 입력을 빠르게 만드는 보조 수단으로 두고 핵심 기록 기능과 분리했습니다.

Gemini가 동작하지 않아도 규칙 기반 Parser와 기존 단계형 Form으로 기록을 계속 추가할 수 있습니다.

### 3. DB 의존성을 낮춘 Storage Fallback

Supabase를 기본 저장소로 사용하지만 설정 전 로컬 개발이나 일시적인 DB 오류에서도 기능을 확인할 수 있도록 `localStorage` fallback을 두었습니다.

### 4. 기록 데이터를 통계 View로 재사용

별도의 통계 데이터를 저장하지 않고 Record 목록을 기반으로 매번 승리·패배·결제 횟수·금액을 계산합니다.

기록 CRUD와 Dashboard가 동일한 원본 데이터를 사용하도록 구성했습니다.

---

## Tech Stack

| Category | Technology |
| --- | --- |
| Framework | Next.js `16.2` |
| UI | React `19.2` |
| AI | Google Gemini API |
| Validation | Zod `4.4` |
| Database | Supabase |
| Fallback Storage | Web localStorage |
| Styling | Global CSS · Pixel RPG UI |
| Quality | ESLint |
| Deploy | Vercel |

---

## Project Structure

```text
.
├─ app/
│  ├─ api/
│  │  ├─ parse-record/
│  │  │  └─ route.js          # Gemini 서버 호출
│  │  └─ records/
│  │     └─ route.js          # Supabase CRUD API
│  ├─ globals.css             # Pixel RPG UI
│  └─ page.jsx                # 전체 화면 / 상태 orchestration
│
├─ components/
│  ├─ NaturalInputChat.jsx     # 자연어 AI 입력
│  ├─ RecordForm.jsx           # 단계형 기록 Form
│  ├─ RecordList.jsx           # 기록 조회 / 검색
│  ├─ StatsDashboard.jsx       # 통계 Dashboard
│  ├─ PlayerProfileAvatar.jsx
│  └─ ui/                      # 공용 UI Component
│
├─ lib/
│  ├─ ai/
│  │  ├─ parsePrompt.js        # Prompt / Rule-based fallback
│  │  └─ parseModelOutput.js   # JSON 추출 / Zod 검증 / 정규화
│  ├─ participantResolve.js    # 참가자 이름 정규화
│  ├─ stats.js                 # 통계 집계
│  ├─ storage.js               # localStorage fallback
│  └─ supabaseServer.js        # Server-only Supabase Client
│
└─ supabase/
   └─ schema.sql               # records table schema
```

---

## Getting Started

### Install

```bash
npm install
```

### Environment

프로젝트 루트에 `.env.local`을 생성합니다.

```env
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL_ID=gemini-2.5-flash-lite

SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

`GEMINI_MODEL_ID`는 선택 값입니다.

Supabase를 사용하는 경우 먼저 `supabase/schema.sql`을 실행해 `records` 테이블을 생성합니다.

> `GEMINI_API_KEY`와 `SUPABASE_SERVICE_ROLE_KEY`는 서버 전용 값이므로 `NEXT_PUBLIC_` 접두사를 사용하지 않습니다.

### Development

```bash
npm run dev
```

### Build

```bash
npm run build
```

---

## Current Scope

이 프로젝트는 실제 점심 내기 기록을 더 재미있고 빠르게 남겨보기 위해 만든 **Toy Project**입니다.

대규모 AI 서비스나 복잡한 도메인 시스템을 목표로 하기보다 다음을 직접 연결해보는 데 초점을 맞췄습니다.

- 자연어 입력을 구조화된 Application Data로 변환
- LLM 출력에 대한 Schema Validation과 Normalization
- 외부 AI 실패에 대응하는 Rule-based Fallback
- Server Route를 통한 Secret 격리
- Supabase와 localStorage를 연결한 저장 전략
- Record 기반 실시간 통계 계산
- 제품 성격에 맞춘 Pixel RPG UI

---

<div align="center">

### 오늘의 패자는 누구인가? 🍦

**한 문장으로 기록하고, 누적 전적은 Dashboard에서 확인합니다.**

[🎮 Demo](https://kb-7-icecream-bet.vercel.app)

</div>
