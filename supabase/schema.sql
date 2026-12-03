-- Bảng lưu tiến độ học cho web "Học từ vựng Minna 25–50".
-- Chạy một lần trong Supabase: Dashboard → SQL Editor → New query → dán file này → Run.

create table if not exists public.study_progress (
  user_id    uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  data       jsonb        not null,
  updated_at timestamptz  not null default now()
);

comment on table public.study_progress is 'Tiến độ học từ vựng Minna (mỗi tài khoản một dòng)';

-- Bật Row Level Security: mỗi người chỉ đọc/ghi được dòng của chính mình.
alter table public.study_progress enable row level security;

drop policy if exists "Xem tiến độ của mình" on public.study_progress;
create policy "Xem tiến độ của mình" on public.study_progress
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Tạo tiến độ của mình" on public.study_progress;
create policy "Tạo tiến độ của mình" on public.study_progress
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Cập nhật tiến độ của mình" on public.study_progress;
create policy "Cập nhật tiến độ của mình" on public.study_progress
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
