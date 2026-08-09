export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: { id: string; username: string; is_admin: boolean; created_at: string };
        Insert: { id: string; username: string; is_admin?: boolean; created_at?: string };
        Update: { id?: string; username?: string; is_admin?: boolean; created_at?: string };
        Relationships: [];
      };
      game_progress: {
        Row: {
          user_id: string;
          discovered: Record<string, boolean>;
          best_runs: number;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          discovered?: Record<string, boolean>;
          best_runs?: number;
          updated_at?: string;
        };
        Update: {
          user_id?: string;
          discovered?: Record<string, boolean>;
          best_runs?: number;
          updated_at?: string;
        };
        Relationships: [];
      };
      runs: {
        Row: {
          id: number;
          user_id: string;
          ending_type: string;
          boss_approval: number;
          group_toxicity: number;
          rounds_completed: number;
          created_at: string;
        };
        Insert: {
          id?: number;
          user_id: string;
          ending_type: string;
          boss_approval: number;
          group_toxicity: number;
          rounds_completed: number;
          created_at?: string;
        };
        Update: {
          id?: number;
          user_id?: string;
          ending_type?: string;
          boss_approval?: number;
          group_toxicity?: number;
          rounds_completed?: number;
          created_at?: string;
        };
        Relationships: [];
      };
      cards: {
        Row: {
          id: string;
          name: string;
          category: string;
          handle: string;
          headline_pre: string;
          headline_flagged: string;
          headline_post: string;
          headline_flagged_real: boolean;
          headline_tell_type: string;
          zone2_kind: string;
          zone2_label: string | null;
          zone2_real: boolean | null;
          zone2_tell_type: string | null;
          image_label: string;
          image_real: boolean;
          image_tell_type: string | null;
          image_url: string | null;
          decoy_kind: string;
          decoy_label: string;
          decoy_real: boolean;
          should_reject: boolean;
          boss_hint: string;
          runs_on: string;
          track: string;
          tell: string;
          is_active: boolean;
          sort_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          category: string;
          handle: string;
          headline_pre?: string;
          headline_flagged: string;
          headline_post?: string;
          headline_flagged_real?: boolean;
          headline_tell_type: string;
          zone2_kind?: string;
          zone2_label?: string | null;
          zone2_real?: boolean | null;
          zone2_tell_type?: string | null;
          image_label: string;
          image_real?: boolean;
          image_tell_type?: string | null;
          image_url?: string | null;
          decoy_kind: string;
          decoy_label: string;
          decoy_real?: boolean;
          should_reject: boolean;
          boss_hint: string;
          runs_on: string;
          track: string;
          tell: string;
          is_active?: boolean;
          sort_order?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          category?: string;
          handle?: string;
          headline_pre?: string;
          headline_flagged?: string;
          headline_post?: string;
          headline_flagged_real?: boolean;
          headline_tell_type?: string;
          zone2_kind?: string;
          zone2_label?: string | null;
          zone2_real?: boolean | null;
          zone2_tell_type?: string | null;
          image_label?: string;
          image_real?: boolean;
          image_tell_type?: string | null;
          image_url?: string | null;
          decoy_kind?: string;
          decoy_label?: string;
          decoy_real?: boolean;
          should_reject?: boolean;
          boss_hint?: string;
          runs_on?: string;
          track?: string;
          tell?: string;
          is_active?: boolean;
          sort_order?: number;
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      leaderboard: {
        Row: {
          user_id: string;
          username: string;
          best_runs: number;
          tells_discovered: number;
          total_runs: number;
        };
        Relationships: [];
      };
    };
    Functions: Record<string, never>;
  };
};
