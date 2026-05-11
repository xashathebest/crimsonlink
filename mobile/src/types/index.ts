export type Profile = {
  id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  course: string | null;
  year_level: string | null;
  department: string | null;
  interests: string[];
};

export type ChatRoom = {
  id: string;
  name: string;
  description: string | null;
  kind: 'global' | 'interest' | 'department' | 'community';
  crimson_score: number;
  member_count?: number;
};

export type Message = {
  id: string;
  room_id: string;
  user_id: string;
  body: string;
  reply_to_id: string | null;
  created_at: string;
  profiles?: Pick<Profile, 'username' | 'avatar_url' | 'department'>;
};

