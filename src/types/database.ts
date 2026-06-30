export type StudentType = "high_school" | "university";

type RankingRow = {
  user_id: string;
  username: string;
  avatar_url: string | null;
  total_minutes: number;
  rank: number;
  display_name: string;
};

type UserStatsRow = {
  user_id: string;
  total_posts: number;
  total_minutes: number;
};

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          username: string;
          display_name: string;
          avatar_url: string | null;
          bio: string | null;
          school_name: string | null;
          student_type: StudentType | null;
          grade: number | null;
          target_exam: string | null;
          is_onboarded: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          username: string;
          display_name: string;
          avatar_url?: string | null;
          bio?: string | null;
          school_name?: string | null;
          student_type?: StudentType | null;
          grade?: number | null;
          target_exam?: string | null;
          is_onboarded?: boolean;
        };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Insert"]>;
        Relationships: [];
      };
      study_records: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          content: string | null;
          subject: string;
          duration_minutes: number;
          study_date: string;
          image_url: string | null;
          like_count: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          content?: string | null;
          subject: string;
          duration_minutes: number;
          study_date: string;
          image_url?: string | null;
        };
        Update: Partial<
          Database["public"]["Tables"]["study_records"]["Insert"]
        >;
        Relationships: [
          {
            foreignKeyName: "study_records_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      likes: {
        Row: {
          id: string;
          user_id: string;
          study_record_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          study_record_id: string;
        };
        Update: Partial<Database["public"]["Tables"]["likes"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "likes_study_record_id_fkey";
            columns: ["study_record_id"];
            isOneToOne: false;
            referencedRelation: "study_records";
            referencedColumns: ["id"];
          },
        ];
      };
      follows: {
        Row: {
          id: string;
          follower_id: string;
          following_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          follower_id: string;
          following_id: string;
        };
        Update: Partial<Database["public"]["Tables"]["follows"]["Insert"]>;
        Relationships: [];
      };
    };
    Views: {
      weekly_ranking: { Row: RankingRow; Relationships: [] };
      monthly_ranking: { Row: RankingRow; Relationships: [] };
      all_time_ranking: { Row: RankingRow; Relationships: [] };
      user_stats: { Row: UserStatsRow; Relationships: [] };
    };
    Functions: Record<string, never>;
  };
}
