# 언제바 · Eonjeba

다 같이 만날 시간, 한 방에 찾기.

When2meet의 진화형 — 드래그 한 번으로 모두의 가능 시간 교집합을 찾고,
나중에는 AI 에이전트가 캘린더를 읽어 자동으로 답을 채워줍니다.

## 기술 스택

- **Next.js 16** (App Router, Turbopack, React 19)
- **Tailwind CSS v4** (CSS-first config)
- **Supabase** (Postgres + RLS + Realtime, `@supabase/ssr`)
- **TypeScript**

## 로컬 실행

```bash
# 1. 의존성 설치
npm install

# 2. 환경변수 설정
cp .env.local.example .env.local
# 그리고 Supabase 대시보드 → Settings → API에서 값 채우기
#   - NEXT_PUBLIC_SUPABASE_URL
#   - NEXT_PUBLIC_SUPABASE_ANON_KEY
#   - SUPABASE_SERVICE_ROLE_KEY (서버 전용, RLS 우회)

# 3. Supabase 스키마 & 시드
# 대시보드 → SQL Editor에 supabase/schema.sql → Run
# 그 다음 supabase/seed.sql → Run (선택)

# 4. dev 서버
npm run dev
```

## 디렉토리

```
app/                  Next.js App Router
  page.tsx              방 목록 (server component)
  create/               방 생성 (Server Action)
  room/[id]/            방 상세 (SSR + client interactivity)
components/
  views/              주요 뷰 (Home/Create/Room)
  time-grid.tsx       드래그 시간선택 + 히트맵 셀
  current-user-provider.tsx  localStorage 기반 사용자 컨텍스트
  site-header.tsx     공용 헤더
lib/
  supabase/           browser / server / admin / types
  db-mappers.ts       snake_case ↔ camelCase 매퍼
  types.ts, utils.ts
supabase/
  schema.sql          users / rooms / availabilities + RLS + Realtime
  seed.sql            샘플 데이터
```

## 배포

[Vercel](https://vercel.com) (서울 ICN1 리전, `vercel.json`에 명시) + GitHub 연동 권장.
환경변수 3개는 Vercel 대시보드의 Project Settings → Environment Variables에서 등록.

## 로드맵

- [x] Phase 1 UI (드래그, 히트맵, 방 생성/입장)
- [x] Supabase 통합 + URL 라우팅
- [x] 디자인 시스템 (뉴트로 키치)
- [ ] Realtime 구독 (양 탭 동시 갱신)
- [ ] Auto-Fill Agent (Google/Outlook Calendar → 자동 시간표)
- [ ] Negotiator Agent (요약 + 최적 시간 인사이트)
- [ ] Room Creator Agent (자연어 → 방 자동 생성)

## 라이선스

비공개 프로토타입.
