-- ==========================================
-- FOLDERS MIGRATION SCRIPT
-- Run this script in Supabase SQL Editor to enable Folder management
-- ==========================================

-- 1. FOLDERS TABLE
create table if not exists public.folders (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references public.profiles(id) on delete cascade not null,
  name text not null,
  description text,
  color text default 'indigo',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 2. FOLDER_SETS JOIN TABLE (Many-to-many between folders and sets)
create table if not exists public.folder_sets (
  id uuid primary key default gen_random_uuid(),
  folder_id uuid references public.folders(id) on delete cascade not null,
  set_id uuid references public.sets(id) on delete cascade not null,
  added_at timestamptz default now(),
  constraint unique_folder_set unique (folder_id, set_id)
);

-- Indexes for fast lookups
create index if not exists idx_folders_owner_id on public.folders(owner_id);
create index if not exists idx_folder_sets_folder_id on public.folder_sets(folder_id);
create index if not exists idx_folder_sets_set_id on public.folder_sets(set_id);

-- Enable RLS
alter table public.folders enable row level security;
alter table public.folder_sets enable row level security;

-- FOLDERS POLICIES
drop policy if exists "Users can view their own folders" on public.folders;
create policy "Users can view their own folders"
  on public.folders for select
  using (auth.uid() = owner_id);

drop policy if exists "Users can create their own folders" on public.folders;
create policy "Users can create their own folders"
  on public.folders for insert
  with check (auth.uid() = owner_id);

drop policy if exists "Users can update their own folders" on public.folders;
create policy "Users can update their own folders"
  on public.folders for update
  using (auth.uid() = owner_id);

drop policy if exists "Users can delete their own folders" on public.folders;
create policy "Users can delete their own folders"
  on public.folders for delete
  using (auth.uid() = owner_id);

-- FOLDER_SETS POLICIES
drop policy if exists "Users can view sets in their own folders" on public.folder_sets;
create policy "Users can view sets in their own folders"
  on public.folder_sets for select
  using (
    exists (
      select 1 from public.folders
      where folders.id = folder_sets.folder_id
      and folders.owner_id = auth.uid()
    )
  );

drop policy if exists "Users can add sets to their own folders" on public.folder_sets;
create policy "Users can add sets to their own folders"
  on public.folder_sets for insert
  with check (
    exists (
      select 1 from public.folders
      where folders.id = folder_sets.folder_id
      and folders.owner_id = auth.uid()
    )
  );

drop policy if exists "Users can remove sets from their own folders" on public.folder_sets;
create policy "Users can remove sets from their own folders"
  on public.folder_sets for delete
  using (
    exists (
      select 1 from public.folders
      where folders.id = folder_sets.folder_id
      and folders.owner_id = auth.uid()
    )
  );
