import { Session } from '@supabase/supabase-js';
import { create } from 'zustand';
import { supabase } from '@/lib/supabase';
import { Profile } from '@/types';

type AuthState = {
  session: Session | null;
  profile: Profile | null;
  loading: boolean;
  bootstrap: () => Promise<void>;
  signOut: () => Promise<void>;
  setProfile: (profile: Profile | null) => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  session: null,
  profile: null,
  loading: true,
  setProfile: (profile) => set({ profile }),
  bootstrap: async () => {
    const { data } = await supabase.auth.getSession();
    set({ session: data.session, loading: false });

    supabase.auth.onAuthStateChange((_event, session) => {
      set({ session });
    });
  },
  signOut: async () => {
    await supabase.auth.signOut();
    set({ session: null, profile: null });
  },
}));

