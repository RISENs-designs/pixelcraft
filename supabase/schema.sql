-- Run once in Supabase: SQL Editor > New query > paste > Run.
create table public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

create table public.project_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null,
  summary text not null default '',
  offerings text[] not null default '{}',
  sort_order int not null default 0
);

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.project_categories(id) on delete restrict,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null,
  description text not null default '',
  cover_url text check (cover_url ~ '^https://'),
  completed_on date,
  client_name text,
  tags text[] not null default '{}',
  tools text[] not null default '{}',
  status text not null default 'draft' check (status in ('draft', 'published')),
  featured boolean not null default false,
  external_url text check (external_url ~ '^https?://'),
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
create index projects_category_idx on public.projects (category_id, status, sort_order);

create table public.project_media (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  kind text not null check (kind in ('image', 'video')),
  url text not null check (url ~ '^https://'),
  alt text not null default '',
  sort_order int not null default 0
);
create index project_media_project_idx on public.project_media (project_id, sort_order);

create function public.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;

alter table public.admins enable row level security;  -- no policies: managed only in the SQL editor
alter table public.project_categories enable row level security;
alter table public.projects enable row level security;
alter table public.project_media enable row level security;

grant select on public.project_categories, public.projects, public.project_media to anon, authenticated;
grant insert, update, delete on public.project_categories, public.projects, public.project_media to authenticated;

create policy "read categories" on public.project_categories for select using (true);
create policy "read published projects" on public.projects for select using (status = 'published');
create policy "read published media" on public.project_media for select
  using (exists (select 1 from public.projects p where p.id = project_id and p.status = 'published'));

create policy "admin categories" on public.project_categories for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin projects" on public.projects for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin media" on public.project_media for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Public bucket for portfolio files (50 MB per file; use YouTube links for long videos).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('portfolio', 'portfolio', true, 52428800,
        array['image/jpeg','image/png','image/webp','video/mp4','video/webm']);
create policy "admin portfolio files" on storage.objects for all to authenticated
  using (bucket_id = 'portfolio' and public.is_admin())
  with check (bucket_id = 'portfolio' and public.is_admin());

-- The six starting categories.
insert into public.project_categories (slug, name, summary, offerings, sort_order) values
  ('video-editing', 'Video Editing', 'Cuts with rhythm, colour and story.', array['Cinematic editing','Promotional videos','Music videos','Wedding films','Social media reels','YouTube videos','Lyric videos','Commercial ads','Motion graphics','Colour grading'], 1),
  ('graphic-design-posters', 'Graphic Design & Posters', 'Visuals that get noticed and remembered.', array['Promotional posters','Event posters','Church posters','Business ads','Social media designs','Branding materials','Festival posters','Digital invitations','Creative campaigns'], 2),
  ('momentos-custom-designs', 'Momentos & Custom Designs', 'Keepsakes designed around the occasion.', array['Custom momentos','Trophies and awards','Event souvenirs','Certificates','Personalised gifts','Commemorative designs','Custom printing designs'], 3),
  ('web-development', 'Web Development', 'Fast, responsive sites and applications.', array['Business websites','Portfolio websites','E-commerce','Landing pages','Web applications','Custom solutions','UI/UX design'], 4),
  ('cybersecurity', 'Cybersecurity', 'Practical security work and awareness.', array['Security awareness','Assessment demonstrations','Website security solutions','Security research','Network security demonstrations','Educational projects'], 5),
  ('ai-generation', 'AI Generation', 'AI-assisted ideas, directed by people.', array['AI images','AI video','AI advertisements','Creative campaigns','Visual concepts','Branding concepts','Content creation'], 6);
