create extension if not exists "pgcrypto";

do $$ begin
  create type room_kind as enum ('global', 'interest', 'department', 'community');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type report_status as enum ('open', 'reviewing', 'resolved', 'dismissed');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type notification_kind as enum ('message', 'mention', 'reply', 'room_activity', 'invite', 'system');
exception when duplicate_object then null;
end $$;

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
  is_online boolean not null default false,
  last_seen_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table profiles add column if not exists is_online boolean not null default false;
alter table profiles add column if not exists last_seen_at timestamptz;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, username, display_name, course, interests)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data ->> 'username', ''), split_part(new.email, '@', 1)),
    coalesce(nullif(new.raw_user_meta_data ->> 'username', ''), split_part(new.email, '@', 1)),
    nullif(new.raw_user_meta_data ->> 'course', ''),
    array['campus', 'study buddies']
  )
  on conflict (id) do update set
    username = excluded.username,
    display_name = coalesce(public.profiles.display_name, excluded.display_name),
    course = coalesce(public.profiles.course, excluded.course),
    updated_at = now();

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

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
  category text,
  is_public boolean not null default true,
  crimson_score integer not null default 0,
  created_by uuid references profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

alter table chat_rooms add column if not exists category text;
alter table chat_rooms add column if not exists is_public boolean not null default true;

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
  edited_at timestamptz,
  read_by uuid[] not null default '{}',
  created_at timestamptz not null default now()
);

alter table messages add column if not exists edited_at timestamptz;
alter table messages add column if not exists read_by uuid[] not null default '{}';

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
  kind notification_kind not null default 'system',
  title text not null,
  body text not null,
  data jsonb not null default '{}',
  read_at timestamptz,
  created_at timestamptz not null default now()
);

alter table notifications add column if not exists kind notification_kind not null default 'system';

create table if not exists interests (
  id uuid primary key default gen_random_uuid(),
  name text unique not null,
  created_at timestamptz not null default now()
);

create table if not exists direct_conversations (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists direct_conversation_members (
  conversation_id uuid references direct_conversations(id) on delete cascade,
  user_id uuid references profiles(id) on delete cascade,
  last_read_at timestamptz,
  created_at timestamptz not null default now(),
  primary key (conversation_id, user_id)
);

create table if not exists direct_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references direct_conversations(id) on delete cascade,
  sender_id uuid not null references profiles(id) on delete cascade,
  body text not null,
  reply_to_id uuid references direct_messages(id) on delete set null,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists blocks (
  blocker_id uuid references profiles(id) on delete cascade,
  blocked_id uuid references profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);

create table if not exists events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  location text,
  starts_at timestamptz not null,
  ends_at timestamptz,
  created_by uuid references profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists typing_indicators (
  room_id uuid references chat_rooms(id) on delete cascade,
  user_id uuid references profiles(id) on delete cascade,
  is_typing boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (room_id, user_id)
);

create index if not exists messages_room_created_idx on messages(room_id, created_at);
create index if not exists chat_rooms_kind_score_idx on chat_rooms(kind, crimson_score desc);
create index if not exists direct_messages_conversation_created_idx on direct_messages(conversation_id, created_at);
create index if not exists events_starts_idx on events(starts_at);

do $$ begin
  alter publication supabase_realtime add table messages;
exception when duplicate_object then null;
end $$;

do $$ begin
  alter publication supabase_realtime add table direct_messages;
exception when duplicate_object then null;
end $$;

do $$ begin
  alter publication supabase_realtime add table typing_indicators;
exception when duplicate_object then null;
end $$;

alter table profiles enable row level security;
alter table communities enable row level security;
alter table chat_rooms enable row level security;
alter table room_members enable row level security;
alter table messages enable row level security;
alter table reactions enable row level security;
alter table reports enable row level security;
alter table notifications enable row level security;
alter table interests enable row level security;
alter table direct_conversations enable row level security;
alter table direct_conversation_members enable row level security;
alter table direct_messages enable row level security;
alter table blocks enable row level security;
alter table events enable row level security;
alter table typing_indicators enable row level security;

drop policy if exists "profiles are readable" on profiles;
drop policy if exists "students update own profile" on profiles;
drop policy if exists "students insert own profile" on profiles;
create policy "profiles are readable" on profiles for select using (true);
create policy "students update own profile" on profiles for update using (auth.uid() = id);
create policy "students insert own profile" on profiles for insert with check (auth.uid() = id);

drop policy if exists "rooms are readable" on chat_rooms;
drop policy if exists "authenticated students create rooms" on chat_rooms;
create policy "rooms are readable" on chat_rooms for select using (true);
create policy "authenticated students create rooms" on chat_rooms for insert with check (auth.role() = 'authenticated');

drop policy if exists "communities are readable" on communities;
drop policy if exists "authenticated students create communities" on communities;
create policy "communities are readable" on communities for select using (true);
create policy "authenticated students create communities" on communities for insert with check (auth.role() = 'authenticated');

drop policy if exists "memberships readable" on room_members;
drop policy if exists "students join rooms as self" on room_members;
drop policy if exists "students leave own rooms" on room_members;
create policy "memberships readable" on room_members for select using (true);
create policy "students join rooms as self" on room_members for insert with check (auth.uid() = user_id);
create policy "students leave own rooms" on room_members for delete using (auth.uid() = user_id);

drop policy if exists "messages readable" on messages;
drop policy if exists "students send own messages" on messages;
create policy "messages readable" on messages for select using (true);
create policy "students send own messages" on messages for insert with check (auth.uid() = user_id);

drop policy if exists "reactions readable" on reactions;
drop policy if exists "students react as self" on reactions;
create policy "reactions readable" on reactions for select using (true);
create policy "students react as self" on reactions for insert with check (auth.uid() = user_id);

drop policy if exists "students create reports" on reports;
drop policy if exists "students read own reports" on reports;
create policy "students create reports" on reports for insert with check (auth.uid() = reporter_id);
create policy "students read own reports" on reports for select using (auth.uid() = reporter_id);

drop policy if exists "students read own notifications" on notifications;
drop policy if exists "interests readable" on interests;
create policy "students read own notifications" on notifications for select using (auth.uid() = user_id);
create policy "interests readable" on interests for select using (true);

drop policy if exists "students read own direct conversations" on direct_conversations;
drop policy if exists "students create direct conversations" on direct_conversations;
create policy "students read own direct conversations" on direct_conversations
  for select using (
    exists (
      select 1 from direct_conversation_members
      where conversation_id = direct_conversations.id and user_id = auth.uid()
    )
  );
create policy "students create direct conversations" on direct_conversations for insert with check (auth.role() = 'authenticated');

drop policy if exists "students read own direct members" on direct_conversation_members;
drop policy if exists "students add direct members" on direct_conversation_members;
create policy "students read own direct members" on direct_conversation_members
  for select using (
    exists (
      select 1 from direct_conversation_members members
      where members.conversation_id = direct_conversation_members.conversation_id and members.user_id = auth.uid()
    )
  );
create policy "students add direct members" on direct_conversation_members for insert with check (auth.role() = 'authenticated');

drop policy if exists "students read own direct messages" on direct_messages;
drop policy if exists "students send direct messages" on direct_messages;
create policy "students read own direct messages" on direct_messages
  for select using (
    exists (
      select 1 from direct_conversation_members
      where conversation_id = direct_messages.conversation_id and user_id = auth.uid()
    )
  );
create policy "students send direct messages" on direct_messages
  for insert with check (
    sender_id = auth.uid()
    and exists (
      select 1 from direct_conversation_members
      where conversation_id = direct_messages.conversation_id and user_id = auth.uid()
    )
  );

drop policy if exists "students manage own blocks" on blocks;
create policy "students manage own blocks" on blocks for all using (auth.uid() = blocker_id) with check (auth.uid() = blocker_id);

drop policy if exists "events are readable" on events;
drop policy if exists "students create events" on events;
create policy "events are readable" on events for select using (true);
create policy "students create events" on events for insert with check (auth.uid() = created_by);

drop policy if exists "typing readable" on typing_indicators;
drop policy if exists "students update own typing" on typing_indicators;
create policy "typing readable" on typing_indicators for select using (true);
create policy "students update own typing" on typing_indicators for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

insert into chat_rooms (name, description, kind, crimson_score)
values
  ('Campus Lounge', 'Open tambayan for hellos, study breaks, and campus life.', 'global', 98),
  ('Study Buddies', 'Find classmates for reviews, notes, and accountability sprints.', 'interest', 86),
  ('Freshman Corner', 'Ask campus questions without feeling awkward about it.', 'community', 72),
  ('CCS Hub', 'Course help, project teammates, and tech org updates.', 'department', 80),
  ('Anime Corner', 'Episodes, art, recommendations, and cozy fandom chat.', 'interest', 68),
  ('Buy & Sell', 'Student-friendly listings, books, uniforms, and supplies.', 'community', 64)
on conflict do nothing;
