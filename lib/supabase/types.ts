/**
 * Supabase row types — hand-written for now. Regenerate via
 * `supabase gen types typescript` once the CLI is wired up.
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          name: string;
          email: string | null;
          calendar_tokens: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          email?: string | null;
          calendar_tokens?: Json;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          email?: string | null;
          calendar_tokens?: Json;
          created_at?: string;
        };
        Relationships: [];
      };
      rooms: {
        Row: {
          id: string;
          title: string;
          dates: string[];
          start_time: number;
          end_time: number;
          created_by: string | null;
          summary_cache: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          dates: string[];
          start_time: number;
          end_time: number;
          created_by?: string | null;
          summary_cache?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          dates?: string[];
          start_time?: number;
          end_time?: number;
          created_by?: string | null;
          summary_cache?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "rooms_created_by_fkey";
            columns: ["created_by"];
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      availabilities: {
        Row: {
          id: string;
          room_id: string;
          user_id: string;
          time_slots: string[];
          is_ai_filled: boolean;
          updated_at: string;
        };
        Insert: {
          id?: string;
          room_id: string;
          user_id: string;
          time_slots?: string[];
          is_ai_filled?: boolean;
          updated_at?: string;
        };
        Update: {
          id?: string;
          room_id?: string;
          user_id?: string;
          time_slots?: string[];
          is_ai_filled?: boolean;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "availabilities_room_id_fkey";
            columns: ["room_id"];
            referencedRelation: "rooms";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "availabilities_user_id_fkey";
            columns: ["user_id"];
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<never, never>;
    Functions: Record<never, never>;
    Enums: Record<never, never>;
    CompositeTypes: Record<never, never>;
  };
}
