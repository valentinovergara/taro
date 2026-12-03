-- Pregunta de journaling guardada con cada tirada
alter table public.readings add column if not exists prompt text;

-- Corazones en comentarios
create table if not exists public.comment_likes (
  comment_id uuid not null references public.comments(id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (comment_id, user_id)
);
alter table public.comment_likes enable row level security;

drop policy if exists "ver corazones de comentarios visibles" on public.comment_likes;
create policy "ver corazones de comentarios visibles" on public.comment_likes for select to authenticated
  using (exists (select 1 from public.comments c where c.id = comment_likes.comment_id));

drop policy if exists "dar corazón" on public.comment_likes;
create policy "dar corazón" on public.comment_likes for insert to authenticated
  with check (comment_likes.user_id = auth.uid() and exists (select 1 from public.comments c where c.id = comment_likes.comment_id));

drop policy if exists "quitar mi corazón" on public.comment_likes;
create policy "quitar mi corazón" on public.comment_likes for delete to authenticated
  using (comment_likes.user_id = auth.uid());

do $$ begin
  alter publication supabase_realtime add table public.comment_likes;
exception when duplicate_object then null; end $$;
