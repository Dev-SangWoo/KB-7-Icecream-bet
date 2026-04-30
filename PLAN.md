# 점심 가위바위보 기록 웹앱 + AI 입력 구현 계획

## 목표

Next.js 기반 단일 웹앱에서 내기 기록을 빠르게 입력하고, 누가 얼마나 냈는지/이겼는지 통계를 확인할 수 있게 합니다. 데이터는 브라우저 `localStorage`에 저장하며, 자연어 문장을 LLM API로 파싱해 자동 입력하고 누락 정보는 인라인 질문으로 보완합니다.

UI는 사용자가 지정한 Maximalism/Dopamine 디자인 시스템을 기준으로 구축해, 강한 시각 개성(다중 패턴/강한 대비/다층 그림자/애니메이션)과 실사용성(접근성/반응형)을 동시에 충족합니다.

## 구현 범위

- 기록 등록: 날짜, 참가자, 승자, 패자(=아이스크림 결제자), 메모
- 가격 기록: 건별 금액(원) 입력
- 기록 목록: 최신순 표시, 수정/삭제
- 검색/필터: 월별, 참가자별, 키워드 검색
- 통계 대시보드: 개인별 승/패, 아이스크림 낸 횟수, 최근 추이
- 금액 통계: 전체 누적 총액, 월별 총액, 개인별 결제 총액
- 자연어 입력: 예) "오늘 A가 이기고 C가 냈어"를 자동 파싱해 폼/저장에 반영
- 누락 정보 질의: 필수 값이 비면 인라인 채팅형 질문으로 1~2턴 내 보완 후 저장
- 디자인 시스템 적용: 다섯 가지 액센트 순환, 충돌 보더, 패턴 레이어링, 과감한 타이포/모션

## 파일/구조 계획

- 앱 진입 및 화면 구성: [app/page.tsx](app/page.tsx)
- 공용 스타일(레이아웃/카드/폼): [app/globals.css](app/globals.css)
- 디자인 토큰 및 테마 설정: [lib/design/tokens.ts](lib/design/tokens.ts)
- UI 클래스 유틸(패턴/그림자/모션): [lib/design/styles.ts](lib/design/styles.ts)
- 타입 정의(기록/필터/집계): [types/rps.ts](types/rps.ts)
- 로컬 저장소 유틸(read/write/마이그레이션): [lib/storage.ts](lib/storage.ts)
- 통계 계산 유틸(집계 함수): [lib/stats.ts](lib/stats.ts)
- AI 파싱 API 라우트: [app/api/parse-record/route.ts](app/api/parse-record/route.ts)
- AI 프롬프트/스키마 유틸: [lib/ai/parsePrompt.ts](lib/ai/parsePrompt.ts)
- UI 컴포넌트
  - 공용 UI 프리미티브: [components/ui/Button.tsx](components/ui/Button.tsx), [components/ui/Card.tsx](components/ui/Card.tsx), [components/ui/Input.tsx](components/ui/Input.tsx)
  - 입력 폼: [components/RecordForm.tsx](components/RecordForm.tsx)
  - 자연어 입력/질의응답: [components/NaturalInputChat.tsx](components/NaturalInputChat.tsx)
  - 목록/필터: [components/RecordList.tsx](components/RecordList.tsx)
  - 대시보드: [components/StatsDashboard.tsx](components/StatsDashboard.tsx)

## 데이터 모델 초안

- `RpsRecord`
  - `id: string`
  - `date: string` (ISO)
  - `players: string[]`
  - `winner: string`
  - `payer: string`
  - `amount: number` (KRW, 건별 결제 금액)
  - `memo?: string`
  - `createdAt: string`
- `ParsedRecordDraft`
  - `date?: string`
  - `players?: string[]`
  - `winner?: string`
  - `payer?: string`
  - `amount?: number`
  - `memo?: string`
  - `missingFields: ("date" | "players" | "winner" | "payer" | "amount")[]`
  - `followupQuestion?: string`

## 상태/흐름 설계

```mermaid
flowchart TD
    pageLoad[PageLoad] --> loadStorage[LoadFromLocalStorage]
    loadStorage --> recordsState[RecordsState]
    recordsState --> filterApply[ApplySearchAndFilters]
    filterApply --> listView[RecordListView]
    recordsState --> statsCalc[CalculateStats]
    statsCalc --> dashboardView[DashboardView]
    formSubmit[FormSubmit] --> validateInput[ValidateInput]
    validateInput --> saveStorage[SaveToLocalStorage]
    saveStorage --> recordsState
    naturalInput[NaturalLanguageInput] --> callParseApi[CallParseRecordApi]
    callParseApi --> draftState[ParsedRecordDraftState]
    draftState -->|"missingFieldsExists"| inlineAsk[InlineFollowupQuestion]
    inlineAsk --> callParseApi
    draftState -->|"requiredFieldsComplete"| saveStorage
```

## AI 입력 설계

- API 방식: 서버 라우트에서 LLM API 호출 후 JSON 스키마로 파싱 결과 정규화
- 파싱 출력: `ParsedRecordDraft` 형태로 반환하고 누락 필드 목록을 함께 전달
- 재질문 전략: 누락 필드 우선순위(`date -> players -> winner -> payer -> amount`)로 짧은 질문 생성
- 안전장치: 결과가 모호하거나 충돌 시 자동 저장하지 않고 사용자 확인 후 확정
- 비용/성능: 최근 대화 컨텍스트만 유지하여 토큰 사용량 최소화

## 디자인 시스템 적용 설계

- 토큰 중앙화: 색상/반경/그림자/타이포/애니메이션 키를 `tokens.ts`로 관리
- 섹션 색 순환: 5개 액센트를 배열로 저장하고 `index % 5`로 일관 적용
- 패턴 레이어: 전역 2개(점/스트라이프) + 섹션별 1~2개(체커/메시) 오버레이
- 공용 컴포넌트: 버튼/카드/입력에 variant 기반 클래스 전략 적용 (중복 스타일 방지)
- 인터랙션: hover에서 scale + shadow + border 변화를 결합, focus는 이중 링
- 모션 접근성: `prefers-reduced-motion`에서 연속 애니메이션 비활성화

## UX 원칙

- 자연어 입력은 기록 폼보다 상단에 배치해 빠른 입력 동선 우선
- AI가 채운 값은 저장 전 시각적으로 확인/수정 가능하게 표시
- 금액은 숫자 입력만 허용하고 천 단위 구분으로 읽기 쉽게 표시
- 누락 질의는 한 번에 하나씩 질문해 인지 부담을 줄임
- 빈 상태에서도 통계/목록 영역이 의미 있는 안내 메시지를 제공
- 모바일에서도 맥시멀리즘 특성을 유지하되 터치 타겟과 가독성 확보

## 구현 단계

1. 디자인 토큰/유틸(색/타입/패턴/그림자/모션) 전역 기반 구성
2. Button/Card/Input 공용 컴포넌트를 맥시멀리즘 규칙으로 구현
3. Next.js 기본 화면에서 기록/목록/통계 3영역 레이아웃 구성
4. 기록 CRUD + localStorage 영속화 구현
5. LLM API 기반 `parse-record` 라우트 및 파싱 스키마/프롬프트 구현
6. 자연어 입력창 + 인라인 후속질문 UI를 폼 상태와 연결
7. 검색/월 필터/참가자 필터를 목록에 연결
8. 통계 집계(승수, 패수, 결제 횟수, 최근 N회 추이) 구현
9. 빈 상태/유효성 검사/오류 처리/반응형 UI 보정
10. 수동 테스트(등록/새로고침/수정/삭제/필터/통계 일치/AI 파싱/재질문/접근성) 수행

## 테스트 체크리스트

- 기록 추가 후 새로고침해도 데이터 유지
- 승자/결제자/참가자 불일치 입력 차단
- 금액이 0 이하/비정상 값일 때 저장 차단
- 월/참가자/검색어 조합 필터 정확 동작
- 수정/삭제 시 목록과 통계가 즉시 동기화
- 전체 누적 총액/월별 총액/개인별 결제 총액 계산이 정확함
- 데이터가 0건일 때도 UI가 깨지지 않음
- 자연어 입력에서 필수 값 누락 시 인라인 질문이 정상적으로 이어짐
- 후속 답변 반영 후 자동으로 저장 가능한 상태로 전환됨
- AI 파싱 실패 시 사용자에게 재시도/수동입력 안내가 노출됨
- 섹션/카드에서 5개 액센트 색 순환 규칙이 일관되게 적용됨
- 키보드 포커스 시 이중 링이 명확히 보이고 탭 이동이 자연스러움
- `prefers-reduced-motion` 환경에서 연속 애니메이션이 비활성화됨
