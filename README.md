# 점심 가위바위보 아이스크림 내기장부

Next.js 기반 기록 웹앱입니다.

## 실행

```bash
npm install
npm run dev
```

## AI 자연어 파싱 (Gemini API, 서버)

`/api/parse-record`에서 **Google Gemini**를 호출합니다. 기본 모델은 **`gemini-2.5-flash-lite`** (무료 구간에서 호출 부담이 상대적으로 적은 편).

### 설정

프로젝트 루트에 `.env.local`을 만들고 ([Google AI Studio](https://aistudio.google.com/apikey) 등에서) API 키를 넣습니다. **이 키는 서버에만 두고** 클라이언트에 노출하지 않습니다.

```bash
GEMINI_API_KEY=여기에_키
```

다른 모델을 쓰려면 (이름은 [문서](https://ai.google.dev/gemini-api/docs/models) 기준):

```bash
GEMINI_MODEL_ID=gemini-2.5-flash-lite
```

- 키가 없거나, API 오류·한도(429)가 나면 **규칙 기반 `fallbackParse`**로만 채웁니다.
- 무료 티어 **RPM/RPD**는 Google 정책에 따라 변할 수 있으니, 429가 나면 잠시 후 다시 시도하세요.

## 기록 저장 (Supabase DB)

기록은 `/api/records` 서버 라우트에서 Supabase `records` 테이블에 저장합니다. 브라우저에 DB 키를 노출하지 않기 위해 서버 환경 변수만 사용합니다.

### 설정

Supabase SQL Editor에서 `supabase/schema.sql`을 실행한 뒤 `.env.local`에 아래 값을 추가합니다.

```bash
SUPABASE_URL=https://프로젝트.ref.supabase.co
SUPABASE_SERVICE_ROLE_KEY=서비스_롤_키
```

- `SUPABASE_SERVICE_ROLE_KEY`는 서버 전용입니다. `NEXT_PUBLIC_` 접두사를 붙이지 마세요.
- Supabase 설정이 없거나 DB 호출이 실패하면 기존처럼 브라우저 `localStorage`를 임시 저장소로 사용합니다.

## 주요 기능

- 자연어 입력 + 누락 정보 안내
- 기록 저장/삭제 (Supabase DB, 설정 전에는 localStorage fallback)
- 참가자 검색/필터
- 승패/기부/금액 통계 대시보드
- Pixel RPG 스타일 UI
