export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      achievements: {
        Row: {
          created_at: string
          description: string
          icon: string
          id: string
          name: string
          slug: string
          xp_reward: number
        }
        Insert: {
          created_at?: string
          description: string
          icon: string
          id?: string
          name: string
          slug: string
          xp_reward?: number
        }
        Update: {
          created_at?: string
          description?: string
          icon?: string
          id?: string
          name?: string
          slug?: string
          xp_reward?: number
        }
        Relationships: []
      }
      assignments: {
        Row: {
          class_id: string
          created_at: string
          due_at: string | null
          id: string
          quiz_id: string
        }
        Insert: {
          class_id: string
          created_at?: string
          due_at?: string | null
          id?: string
          quiz_id: string
        }
        Update: {
          class_id?: string
          created_at?: string
          due_at?: string | null
          id?: string
          quiz_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "assignments_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assignments_quiz_id_fkey"
            columns: ["quiz_id"]
            isOneToOne: false
            referencedRelation: "quizzes"
            referencedColumns: ["id"]
          },
        ]
      }
      attempt_answers: {
        Row: {
          answered_at: string
          attempt_id: string
          id: string
          is_correct: boolean
          points_awarded: number
          question_id: string
          selected_answer: string
        }
        Insert: {
          answered_at?: string
          attempt_id: string
          id?: string
          is_correct: boolean
          points_awarded: number
          question_id: string
          selected_answer: string
        }
        Update: {
          answered_at?: string
          attempt_id?: string
          id?: string
          is_correct?: boolean
          points_awarded?: number
          question_id?: string
          selected_answer?: string
        }
        Relationships: [
          {
            foreignKeyName: "attempt_answers_attempt_id_fkey"
            columns: ["attempt_id"]
            isOneToOne: false
            referencedRelation: "attempts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attempt_answers_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
        ]
      }
      attempts: {
        Row: {
          assignment_id: string
          completed_at: string
          correct_answers: number
          duration_seconds: number | null
          id: string
          quiz_id: string
          score: number
          started_at: string
          student_id: string
          total_questions: number
          xp_earned: number
        }
        Insert: {
          assignment_id: string
          completed_at?: string
          correct_answers: number
          duration_seconds?: number | null
          id?: string
          quiz_id: string
          score: number
          started_at: string
          student_id: string
          total_questions: number
          xp_earned: number
        }
        Update: {
          assignment_id?: string
          completed_at?: string
          correct_answers?: number
          duration_seconds?: number | null
          id?: string
          quiz_id?: string
          score?: number
          started_at?: string
          student_id?: string
          total_questions?: number
          xp_earned?: number
        }
        Relationships: [
          {
            foreignKeyName: "attempts_assignment_id_fkey"
            columns: ["assignment_id"]
            isOneToOne: false
            referencedRelation: "assignments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attempts_quiz_id_fkey"
            columns: ["quiz_id"]
            isOneToOne: false
            referencedRelation: "quizzes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attempts_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      class_members: {
        Row: {
          class_id: string
          id: string
          joined_at: string
          student_id: string
        }
        Insert: {
          class_id: string
          id?: string
          joined_at?: string
          student_id: string
        }
        Update: {
          class_id?: string
          id?: string
          joined_at?: string
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "class_members_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "class_members_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      classes: {
        Row: {
          class_code: string
          created_at: string
          id: string
          name: string
          section: string | null
          subject: string | null
          teacher_id: string
          updated_at: string
        }
        Insert: {
          class_code?: string
          created_at?: string
          id?: string
          name: string
          section?: string | null
          subject?: string | null
          teacher_id: string
          updated_at?: string
        }
        Update: {
          class_code?: string
          created_at?: string
          id?: string
          name?: string
          section?: string | null
          subject?: string | null
          teacher_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "classes_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      integer_ace_attempts: {
        Row: {
          completed_at: string
          created_at: string
          device_attempt_id: string
          payload: Json
          quiz_key: string
          release_id: string | null
          score: number
          student_id: string
          total_questions: number
        }
        Insert: {
          completed_at: string
          created_at?: string
          device_attempt_id: string
          payload?: Json
          quiz_key: string
          release_id?: string | null
          score: number
          student_id: string
          total_questions: number
        }
        Update: {
          completed_at?: string
          created_at?: string
          device_attempt_id?: string
          payload?: Json
          quiz_key?: string
          release_id?: string | null
          score?: number
          student_id?: string
          total_questions?: number
        }
        Relationships: [
          {
            foreignKeyName: "integer_ace_attempts_release_id_fkey"
            columns: ["release_id"]
            isOneToOne: false
            referencedRelation: "integer_ace_releases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "integer_ace_attempts_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      integer_ace_release_assignments: {
        Row: {
          class_id: string
          created_at: string
          id: string
          release_id: string
          teacher_id: string
        }
        Insert: {
          class_id: string
          created_at?: string
          id?: string
          release_id: string
          teacher_id: string
        }
        Update: {
          class_id?: string
          created_at?: string
          id?: string
          release_id?: string
          teacher_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "integer_ace_release_assignments_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "integer_ace_release_assignments_release_id_fkey"
            columns: ["release_id"]
            isOneToOne: false
            referencedRelation: "integer_ace_releases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "integer_ace_release_assignments_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      integer_ace_releases: {
        Row: {
          checksum: string
          created_at: string
          expires_at: string | null
          id: string
          manifest: Json
          published_at: string
          status: string
          teacher_id: string
          title: string
          version: string
        }
        Insert: {
          checksum: string
          created_at?: string
          expires_at?: string | null
          id?: string
          manifest: Json
          published_at?: string
          status?: string
          teacher_id: string
          title: string
          version: string
        }
        Update: {
          checksum?: string
          created_at?: string
          expires_at?: string | null
          id?: string
          manifest?: Json
          published_at?: string
          status?: string
          teacher_id?: string
          title?: string
          version?: string
        }
        Relationships: [
          {
            foreignKeyName: "integer_ace_releases_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      integer_ace_sync_codes: {
        Row: {
          code: string
          created_at: string
          id: string
          release_id: string
          revoked_at: string | null
        }
        Insert: {
          code: string
          created_at?: string
          id?: string
          release_id: string
          revoked_at?: string | null
        }
        Update: {
          code?: string
          created_at?: string
          id?: string
          release_id?: string
          revoked_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "integer_ace_sync_codes_release_id_fkey"
            columns: ["release_id"]
            isOneToOne: false
            referencedRelation: "integer_ace_releases"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          full_name: string
          id: string
          role: Database["public"]["Enums"]["user_role"]
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          full_name: string
          id: string
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string
          id?: string
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string
        }
        Relationships: []
      }
      questions: {
        Row: {
          choices: Json | null
          correct_answer: string
          created_at: string
          id: string
          image_path: string | null
          order_index: number
          points: number
          question_text: string
          question_type: Database["public"]["Enums"]["question_type"]
          quiz_id: string
          updated_at: string
        }
        Insert: {
          choices?: Json | null
          correct_answer: string
          created_at?: string
          id?: string
          image_path?: string | null
          order_index: number
          points?: number
          question_text: string
          question_type: Database["public"]["Enums"]["question_type"]
          quiz_id: string
          updated_at?: string
        }
        Update: {
          choices?: Json | null
          correct_answer?: string
          created_at?: string
          id?: string
          image_path?: string | null
          order_index?: number
          points?: number
          question_text?: string
          question_type?: Database["public"]["Enums"]["question_type"]
          quiz_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "questions_quiz_id_fkey"
            columns: ["quiz_id"]
            isOneToOne: false
            referencedRelation: "quizzes"
            referencedColumns: ["id"]
          },
        ]
      }
      quizzes: {
        Row: {
          created_at: string
          description: string | null
          difficulty: Database["public"]["Enums"]["quiz_difficulty"]
          game_mode: Database["public"]["Enums"]["game_mode"]
          id: string
          is_published: boolean
          subject: string | null
          teacher_id: string
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          difficulty?: Database["public"]["Enums"]["quiz_difficulty"]
          game_mode?: Database["public"]["Enums"]["game_mode"]
          id?: string
          is_published?: boolean
          subject?: string | null
          teacher_id: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          difficulty?: Database["public"]["Enums"]["quiz_difficulty"]
          game_mode?: Database["public"]["Enums"]["game_mode"]
          id?: string
          is_published?: boolean
          subject?: string | null
          teacher_id?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "quizzes_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      student_achievements: {
        Row: {
          achievement_id: string
          id: string
          student_id: string
          unlocked_at: string
        }
        Insert: {
          achievement_id: string
          id?: string
          student_id: string
          unlocked_at?: string
        }
        Update: {
          achievement_id?: string
          id?: string
          student_id?: string
          unlocked_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_achievements_achievement_id_fkey"
            columns: ["achievement_id"]
            isOneToOne: false
            referencedRelation: "achievements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "student_achievements_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      student_pairing_codes: {
        Row: {
          class_id: string
          code: string
          created_at: string
          expires_at: string
          id: string
          redeemed_at: string | null
          student_id: string | null
          teacher_id: string
        }
        Insert: {
          class_id: string
          code: string
          created_at?: string
          expires_at?: string
          id?: string
          redeemed_at?: string | null
          student_id?: string | null
          teacher_id: string
        }
        Update: {
          class_id?: string
          code?: string
          created_at?: string
          expires_at?: string
          id?: string
          redeemed_at?: string | null
          student_id?: string | null
          teacher_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_pairing_codes_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "student_pairing_codes_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "student_pairing_codes_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      student_profiles: {
        Row: {
          address: string | null
          birthdate: string | null
          first_name: string
          id: string
          last_name: string
          middle_name: string | null
          school: string | null
          section: string | null
          updated_at: string
        }
        Insert: {
          address?: string | null
          birthdate?: string | null
          first_name: string
          id: string
          last_name: string
          middle_name?: string | null
          school?: string | null
          section?: string | null
          updated_at?: string
        }
        Update: {
          address?: string | null
          birthdate?: string | null
          first_name?: string
          id?: string
          last_name?: string
          middle_name?: string | null
          school?: string | null
          section?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_profiles_id_fkey"
            columns: ["id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      student_progress: {
        Row: {
          current_streak: number
          level: number
          longest_streak: number
          quizzes_completed: number
          student_id: string
          updated_at: string
          xp: number
        }
        Insert: {
          current_streak?: number
          level?: number
          longest_streak?: number
          quizzes_completed?: number
          student_id: string
          updated_at?: string
          xp?: number
        }
        Update: {
          current_streak?: number
          level?: number
          longest_streak?: number
          quizzes_completed?: number
          student_id?: string
          updated_at?: string
          xp?: number
        }
        Relationships: [
          {
            foreignKeyName: "student_progress_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      can_access_assignment: {
        Args: { assignment_uuid: string }
        Returns: boolean
      }
      can_student_read_quiz: { Args: { quiz_uuid: string }; Returns: boolean }
      generate_class_code: { Args: never; Returns: string }
      get_assignment_questions: {
        Args: { assignment_uuid: string }
        Returns: {
          choices: Json
          game_mode: Database["public"]["Enums"]["game_mode"]
          id: string
          order_index: number
          points: number
          question_text: string
          question_type: Database["public"]["Enums"]["question_type"]
        }[]
      }
      get_attempt_review: {
        Args: { attempt_uuid: string }
        Returns: {
          correct_answer: string
          is_correct: boolean
          order_index: number
          points_awarded: number
          points_possible: number
          question_id: string
          question_text: string
          selected_answer: string
        }[]
      }
      get_class_leaderboard: {
        Args: { class_uuid: string }
        Returns: {
          full_name: string
          level: number
          quizzes_completed: number
          rank: number
          student_id: string
          xp: number
        }[]
      }
      get_integer_ace_release: { Args: { sync_code: string }; Returns: Json }
      get_teacher_quiz_question_analytics: {
        Args: { quiz_uuid: string }
        Returns: {
          accuracy: number
          correct_count: number
          order_index: number
          question_id: string
          question_text: string
          response_count: number
        }[]
      }
      is_class_member: { Args: { class_uuid: string }; Returns: boolean }
      is_student: { Args: never; Returns: boolean }
      is_teacher: { Args: never; Returns: boolean }
      join_class_by_code: {
        Args: { code: string }
        Returns: {
          id: string
          name: string
          section: string
          subject: string
        }[]
      }
      level_for_xp: { Args: { value: number }; Returns: number }
      owns_class: { Args: { class_uuid: string }; Returns: boolean }
      owns_quiz: { Args: { quiz_uuid: string }; Returns: boolean }
      redeem_student_pairing_code: {
        Args: {
          address: string
          birthdate: string
          first_name: string
          last_name: string
          middle_name: string
          pairing_code: string
          school: string
          section: string
        }
        Returns: {
          class_id: string
          class_name: string
          class_section: string
          class_subject: string
        }[]
      }
      reorder_question: {
        Args: { move_direction: string; question_uuid: string }
        Returns: undefined
      }
      submit_quiz_attempt: {
        Args: { answers: Json; assignment_uuid: string }
        Returns: {
          attempt_id: string
          correct_answers: number
          level: number
          score: number
          total_questions: number
          xp_earned: number
        }[]
      }
      upsert_integer_ace_attempts: { Args: { attempts: Json }; Returns: number }
      upsert_integer_ace_student_profile: {
        Args: {
          address: string
          birthdate: string
          first_name: string
          last_name: string
          middle_name: string
          school: string
          section: string
        }
        Returns: undefined
      }
    }
    Enums: {
      game_mode: "classic" | "time_attack" | "survival"
      question_type: "multiple_choice" | "true_false"
      quiz_difficulty: "easy" | "medium" | "hard"
      user_role: "teacher" | "student"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      game_mode: ["classic", "time_attack", "survival"],
      question_type: ["multiple_choice", "true_false"],
      quiz_difficulty: ["easy", "medium", "hard"],
      user_role: ["teacher", "student"],
    },
  },
} as const
