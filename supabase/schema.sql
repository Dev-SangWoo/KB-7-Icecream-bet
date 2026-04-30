create table if not exists public.records (
  id text primary key,
  date date,
  players jsonb not null default '[]'::jsonb,
  winner text,
  loser text,
  payer text,
  item text,
  amount integer not null default 0,
  memo text,
  created_at timestamptz not null default now()
);

create index if not exists records_created_at_idx
  on public.records (created_at desc);

-- 서버 라우트에서 SUPABASE_SERVICE_ROLE_KEY를 쓰면 RLS 정책 없이도 접근됩니다.
-- 브라우저에서 직접 접근하지 않도록 이 앱은 /api/records를 통해서만 DB를 사용합니다.
