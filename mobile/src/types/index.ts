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
  is_online?: boolean;
  last_seen_at?: string | null;
};

export type ChatRoom = {
  id: string;
  name: string;
  description: string | null;
  kind: 'global' | 'interest' | 'department' | 'community';
  category?: string | null;
  is_public?: boolean;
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

export type DirectConversation = {
  id: string;
  created_at: string;
  updated_at: string;
};

export type DirectMessage = {
  id: string;
  conversation_id: string;
  sender_id: string;
  body: string;
  reply_to_id: string | null;
  read_at: string | null;
  created_at: string;
};

export type CampusEvent = {
  id: string;
  title: string;
  description: string | null;
  location: string | null;
  starts_at: string;
  ends_at: string | null;
  created_by: string | null;
};
