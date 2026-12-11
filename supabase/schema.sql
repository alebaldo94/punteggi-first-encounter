-- Classifica Breccia
create table if not exists breccia_scores (
  id           bigserial primary key,
  name         varchar(16) not null check (char_length(name) >= 2),
  score        integer not null check (score >= 0),
  wave         integer not null default 0 check (wave >= 0),
  duration_sec integer not null default 0 check (duration_sec >= 0),
  played_on    date not null default current_date,
  created_at   timestamptz not null default now()
);
create index if not exists breccia_scores_rank_idx on breccia_scores (score desc, created_at);
create index if not exists breccia_scores_day_idx on breccia_scores (played_on, score desc);

alter table breccia_scores enable row level security;
-- Lettura pubblica (pagine classifica). Nessuna policy di insert/update/delete:
-- le scritture passano solo dalla Edge Function con service role.
drop policy if exists "lettura pubblica" on breccia_scores;
create policy "lettura pubblica" on breccia_scores for select using (true);
