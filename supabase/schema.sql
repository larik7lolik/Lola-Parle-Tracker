-- ============================================================
-- Lola Parle Tracker — схема Supabase (PostgreSQL)
-- Запусти в Supabase → SQL Editor → New query → Run
-- ============================================================

-- Пользователи (ученики)
create table if not exists public.users (
  tg_id              text primary key,
  name               text not null default 'ami',
  registered         boolean not null default false,
  level              text not null default 'A1' check (level in ('A1','A2','B1','B2')),
  croissants_balance integer not null default 0,
  croissants_total   integer not null default 0,
  streak_days        integer not null default 0,
  last_activity_date date,
  week_start         date,
  week_count         integer not null default 0,
  podcast_count      integer not null default 0,
  note_count         integer not null default 0,
  joined_at          timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

-- Отметки занятий
create table if not exists public.activities (
  id         text primary key,
  user_id    text not null references public.users (tg_id) on delete cascade,
  type       text not null check (type in ('hw','lesson','pronunciation','streak')),
  points     integer not null,
  note       text not null default '',
  created_at timestamptz not null default now()
);

-- Достижения (открытки)
create table if not exists public.achievements (
  id          text not null,            -- триггер: first_hw, streak_7, ...
  user_id     text not null references public.users (tg_id) on delete cascade,
  title       text not null default '',
  message     text not null default '',
  art         text not null default 'eiffel',
  unlocked_at timestamptz not null default now(),
  primary key (user_id, id)
);

-- Полезные материалы
create table if not exists public.resources (
  id          text primary key,
  title       text not null,
  url         text not null,
  type        text not null check (type in ('video','podcast')),
  level_tag   text not null,
  description text not null default '',
  added_at    timestamptz not null default now()
);

-- Зеркало списка учеников для админ-панели
create table if not exists public.students (
  tg_id       text primary key,
  name        text not null default 'ami',
  croissants  integer not null default 0,
  streak      integer not null default 0,
  last_active date
);

-- Индексы
create index if not exists idx_activities_user on public.activities (user_id, created_at desc);
create index if not exists idx_achievements_user on public.achievements (user_id);

-- ============================================================
-- RLS (Row Level Security).
-- MVP: разрешаем всё для анонимного ключа — данные не личные/чувствительные.
-- На этапе продакшена замени на валидацию Telegram initData на сервере.
-- ============================================================
alter table public.users        enable row level security;
alter table public.activities   enable row level security;
alter table public.achievements enable row level security;
alter table public.resources    enable row level security;
alter table public.students     enable row level security;

create policy "mvp_anon_all_users"        on public.users        for all using (true) with check (true);
create policy "mvp_anon_all_activities"   on public.activities   for all using (true) with check (true);
create policy "mvp_anon_all_achievements" on public.achievements for all using (true) with check (true);
create policy "mvp_anon_all_resources"    on public.resources    for all using (true) with check (true);
create policy "mvp_anon_all_students"     on public.students     for all using (true) with check (true);
