create extension if not exists "pgcrypto";

create type room_kind as enum ('global', 'interest', 'department', 'community');
create type report_status as enum ('open', 'reviewing', 'resolved', 'dismissed');

create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  display_name text,
  avatar_url text,
  bio text,
  course text,
  year_level text,
  department text,
  interests text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists communities (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  avatar_url text,
  created_by uuid references profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists chat_rooms (
  id uuid primary key default gen_random_uuid(),
  community_id uuid references communities(id) on delete set null,
  name text not null,
  description text,
  kind room_kind not null default 'community',
  crimson_score integer not null default 0,
  created_by uuid references profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists room_members (
  room_id uuid references chat_rooms(id) on delete cascade,
  user_id uuid references profiles(id) on delete cascade,
  role text not null default 'member',
  joined_at timestamptz not null default now(),
  primary key (room_id, user_id)
);

create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references chat_rooms(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  body text not null,
  reply_to_id uuid references messages(id) on delete set null,
  moderation_score double precision not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists reactions (
  id uuid primary key default gen_random_uuid(),
  message_id uuid not null references messages(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  emoji text not null,
  created_at timestamptz not null default now(),
  unique (message_id, user_id, emoji)
);

create table if not exists reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references profiles(id) on delete cascade,
  reported_user_id uuid not null references profiles(id) on delete cascade,
  message_id uuid references messages(id) on delete set null,
  reason text not null,
  status report_status not null default 'open',
  created_at timestamptz not null default now()
);

create table if not exists notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  title text not null,
  body text not null,
  data jsonb not null default '{}',
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists interests (
  id uuid primary key default gen_random_uuid(),
  name text unique not null,
  created_at timestamptz not null default now()
);

create index if not exists messages_room_created_idx on messages(room_id, created_at);
create index if not exists chat_rooms_kind_score_idx on chat_rooms(kind, crimson_score desc);

alter publication supabase_realtime add table messages;

alter table profiles enable row level security;
alter table communities enable row level security;
alter table chat_rooms enable row level security;
alter table room_members enable row level security;
alter table messages enable row level security;
alter table reactions enable row level security;
alter table reports enable row level security;
alter table notifications enable row level security;
alter table interests enable row level security;

create policy "profiles are readable" on profiles for select using (true);
create policy "students update own profile" on profiles for update using (auth.uid() = id);
create policy "students insert own profile" on profiles for insert with check (auth.uid() = id);

create policy "rooms are readable" on chat_rooms for select using (true);
create policy "authenticated students create rooms" on chat_rooms for insert with check (auth.role() = 'authenticated');

create policy "communities are readable" on communities for select using (true);
create policy "authenticated students create communities" on communities for insert with check (auth.role() = 'authenticated');

create policy "memberships readable" on room_members for select using (true);
create policy "students join rooms as self" on room_members for insert with check (auth.uid() = user_id);

create policy "messages readable" on messages for select using (true);
create policy "students send own messages" on messages for insert with check (auth.uid() = user_id);

create policy "reactions readable" on reactions for select using (true);
create policy "students react as self" on reactions for insert with check (auth.uid() = user_id);

create policy "students create reports" on reports for insert with check (auth.uid() = reporter_id);
create policy "students read own reports" on reports for select using (auth.uid() = reporter_id);

create policy "students read own notifications" on notifications for select using (auth.uid() = user_id);
create policy "interests readable" on interests for select using (true);

insert into chat_rooms (name, description, kind, crimson_score)
values
  ('Campus Lounge', 'Open tambayan for hellos, study breaks, and campus life.', 'global', 98),
  ('Study Buddies', 'Find classmates for reviews, notes, and accountability sprints.', 'interest', 86),
  ('Freshman Corner', 'Ask campus questions without feeling awkward about it.', 'community', 72)
on conflict do nothing;

