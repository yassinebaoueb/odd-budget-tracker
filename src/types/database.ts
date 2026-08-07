/**
 * Database type definitions for ODD Budget Tracker.
 * Matches the schema defined in supabase/migrations/.
 *
 * These types are manually maintained to match the database schema.
 * In production, use `npx supabase gen types typescript` to auto-generate.
 */

export type Database = {
  public: {
    Tables: {
      governorates: {
        Row: {
          id: number;
          name_fr: string;
          name_ar: string;
          code: string | null;
          created_at: string;
        };
        Insert: {
          id?: number;
          name_fr: string;
          name_ar: string;
          code?: string | null;
          created_at?: string;
        };
        Update: {
          id?: number;
          name_fr?: string;
          name_ar?: string;
          code?: string | null;
          created_at?: string;
        };
      };
      municipalities: {
        Row: {
          id: string;
          name_fr: string;
          name_ar: string;
          governorate_id: number;
          municipality_code: string | null;
          population: number | null;
          years_available: string | null;
          budget_total: number | null;
          sdg_score: number | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name_fr: string;
          name_ar: string;
          governorate_id: number;
          municipality_code?: string | null;
          population?: number | null;
          years_available?: string | null;
          budget_total?: number | null;
          sdg_score?: number | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name_fr?: string;
          name_ar?: string;
          governorate_id?: number;
          municipality_code?: string | null;
          population?: number | null;
          years_available?: string | null;
          budget_total?: number | null;
          sdg_score?: number | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      user_profiles: {
        Row: {
          id: string;
          user_id: string;
          full_name: string;
          role: "admin" | "analyst" | "decision_maker" | "reader";
          avatar_url: string | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          full_name: string;
          role?: "admin" | "analyst" | "decision_maker" | "reader";
          avatar_url?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          full_name?: string;
          role?: "admin" | "analyst" | "decision_maker" | "reader";
          avatar_url?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      budget_codes: {
        Row: {
          id: string;
          code: string;
          title_fr: string;
          title_ar: string | null;
          description: string | null;
          category: string | null;
          line_type: "expense" | "revenue" | "investment" | null;
          is_active: boolean;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          code: string;
          title_fr: string;
          title_ar?: string | null;
          description?: string | null;
          category?: string | null;
          line_type?: "expense" | "revenue" | "investment" | null;
          is_active?: boolean;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          code?: string;
          title_fr?: string;
          title_ar?: string | null;
          description?: string | null;
          category?: string | null;
          line_type?: "expense" | "revenue" | "investment" | null;
          is_active?: boolean;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      sdgs: {
        Row: {
          id: number;
          number: number;
          title_fr: string;
          title_ar: string | null;
          description: string | null;
          color_hex: string | null;
          icon_url: string | null;
        };
        Insert: {
          id?: number;
          number: number;
          title_fr: string;
          title_ar?: string | null;
          description?: string | null;
          color_hex?: string | null;
          icon_url?: string | null;
        };
        Update: {
          id?: number;
          number?: number;
          title_fr?: string;
          title_ar?: string | null;
          description?: string | null;
          color_hex?: string | null;
          icon_url?: string | null;
        };
      };
      budget_imports: {
        Row: {
          id: string;
          municipality_id: string;
          year: number;
          file_name: string;
          file_url: string;
          file_size_bytes: number | null;
          status: "pending" | "processing" | "validated" | "error" | "archived";
          total_lines_extracted: number;
          error_message: string | null;
          imported_by: string;
          validated_by: string | null;
          validated_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          municipality_id: string;
          year: number;
          file_name: string;
          file_url: string;
          file_size_bytes?: number | null;
          status?: "pending" | "processing" | "validated" | "error" | "archived";
          total_lines_extracted?: number;
          error_message?: string | null;
          imported_by: string;
          validated_by?: string | null;
          validated_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          municipality_id?: string;
          year?: number;
          file_name?: string;
          file_url?: string;
          file_size_bytes?: number | null;
          status?: "pending" | "processing" | "validated" | "error" | "archived";
          total_lines_extracted?: number;
          error_message?: string | null;
          imported_by?: string;
          validated_by?: string | null;
          validated_at?: string | null;
          created_at?: string;
        };
      };
      budget_lines: {
        Row: {
          id: string;
          budget_import_id: string;
          municipality_id: string;
          year: number;
          budget_code: string;
          budget_code_id: string | null;
          budget_title: string;
          line_type: "expense" | "revenue" | "investment" | "unknown" | null;
          amount_planned: number;
          amount_realized: number | null;
          is_matched: boolean;
          row_number: number | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          budget_import_id: string;
          municipality_id: string;
          year: number;
          budget_code: string;
          budget_code_id?: string | null;
          budget_title: string;
          line_type?: "expense" | "revenue" | "investment" | "unknown" | null;
          amount_planned?: number;
          amount_realized?: number | null;
          is_matched?: boolean;
          row_number?: number | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          budget_import_id?: string;
          municipality_id?: string;
          year?: number;
          budget_code?: string;
          budget_code_id?: string | null;
          budget_title?: string;
          line_type?: "expense" | "revenue" | "investment" | "unknown" | null;
          amount_planned?: number;
          amount_realized?: number | null;
          is_matched?: boolean;
          row_number?: number | null;
          created_at?: string;
        };
      };
      budget_code_sdg_mapping: {
        Row: {
          id: string;
          budget_code_id: string;
          sdg_id: number;
          sign: 1 | -1;
          weight: number;
          justification: string | null;
          created_by: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          budget_code_id: string;
          sdg_id: number;
          sign?: 1 | -1;
          weight?: number;
          justification?: string | null;
          created_by: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          budget_code_id?: string;
          sdg_id?: number;
          sign?: 1 | -1;
          weight?: number;
          justification?: string | null;
          created_by?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      sdg_results: {
        Row: {
          id: string;
          municipality_id: string;
          year: number;
          sdg_id: number;
          total_positive_amount: number;
          total_negative_amount: number;
          net_amount: number;
          total_budget: number;
          percentage_of_budget: number;
          score: number;
          calculation_method: "simple" | "weighted" | null;
          calculated_by: string | null;
          calculated_at: string;
        };
        Insert: {
          id?: string;
          municipality_id: string;
          year: number;
          sdg_id: number;
          total_positive_amount?: number;
          total_negative_amount?: number;
          net_amount?: number;
          total_budget?: number;
          percentage_of_budget?: number;
          score?: number;
          calculation_method?: "simple" | "weighted" | null;
          calculated_by?: string | null;
          calculated_at?: string;
        };
        Update: {
          id?: string;
          municipality_id?: string;
          year?: number;
          sdg_id?: number;
          total_positive_amount?: number;
          total_negative_amount?: number;
          net_amount?: number;
          total_budget?: number;
          percentage_of_budget?: number;
          score?: number;
          calculation_method?: "simple" | "weighted" | null;
          calculated_by?: string | null;
          calculated_at?: string;
        };
      };
      calculation_logs: {
        Row: {
          id: string;
          municipality_id: string;
          year: number;
          status: "started" | "completed" | "failed";
          total_lines_processed: number;
          total_lines_mapped: number;
          total_budget_amount: number;
          calculation_method: string;
          triggered_by: string;
          error_message: string | null;
          started_at: string;
          completed_at: string | null;
        };
        Insert: {
          id?: string;
          municipality_id: string;
          year: number;
          status: "started" | "completed" | "failed";
          total_lines_processed?: number;
          total_lines_mapped?: number;
          total_budget_amount?: number;
          calculation_method: string;
          triggered_by: string;
          error_message?: string | null;
          started_at?: string;
          completed_at?: string | null;
        };
        Update: {
          id?: string;
          municipality_id?: string;
          year?: number;
          status?: "started" | "completed" | "failed";
          total_lines_processed?: number;
          total_lines_mapped?: number;
          total_budget_amount?: number;
          calculation_method?: string;
          triggered_by?: string;
          error_message?: string | null;
          started_at?: string;
          completed_at?: string | null;
        };
      };
      export_logs: {
        Row: {
          id: string;
          export_type: "pdf" | "excel" | "summary";
          municipality_ids: string[] | null;
          year_from: number;
          year_to: number;
          file_url: string | null;
          generated_by: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          export_type: "pdf" | "excel" | "summary";
          municipality_ids?: string[] | null;
          year_from: number;
          year_to: number;
          file_url?: string | null;
          generated_by: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          export_type?: "pdf" | "excel" | "summary";
          municipality_ids?: string[] | null;
          year_from?: number;
          year_to?: number;
          file_url?: string | null;
          generated_by?: string;
          created_at?: string;
        };
      };
      ai_suggestions: {
        Row: {
          id: string;
          budget_code_id: string;
          sdg_id: number;
          confidence: number;
          suggested_sign: 1 | -1;
          suggested_weight: number;
          reasoning: string | null;
          ai_provider: string;
          ai_model: string;
          status: "pending" | "accepted" | "rejected" | "modified";
          reviewed_by: string | null;
          reviewed_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          budget_code_id: string;
          sdg_id: number;
          confidence: number;
          suggested_sign?: 1 | -1;
          suggested_weight?: number;
          reasoning?: string | null;
          ai_provider: string;
          ai_model: string;
          status?: "pending" | "accepted" | "rejected" | "modified";
          reviewed_by?: string | null;
          reviewed_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          budget_code_id?: string;
          sdg_id?: number;
          confidence?: number;
          suggested_sign?: 1 | -1;
          suggested_weight?: number;
          reasoning?: string | null;
          ai_provider?: string;
          ai_model?: string;
          status?: "pending" | "accepted" | "rejected" | "modified";
          reviewed_by?: string | null;
          reviewed_at?: string | null;
          created_at?: string;
        };
      };
      ai_feedback: {
        Row: {
          id: string;
          ai_suggestion_id: string;
          feedback_type: "accept" | "reject" | "modify";
          comment: string | null;
          submitted_by: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          ai_suggestion_id: string;
          feedback_type: "accept" | "reject" | "modify";
          comment?: string | null;
          submitted_by: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          ai_suggestion_id?: string;
          feedback_type?: "accept" | "reject" | "modify";
          comment?: string | null;
          submitted_by?: string;
          created_at?: string;
        };
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      get_user_role: {
        Args: Record<string, never>;
        Returns: string;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

// Convenience type aliases
export type Governorate = Database["public"]["Tables"]["governorates"]["Row"];
export type Municipality = Database["public"]["Tables"]["municipalities"]["Row"];
export type UserProfile = Database["public"]["Tables"]["user_profiles"]["Row"];
export type BudgetCode = Database["public"]["Tables"]["budget_codes"]["Row"];
export type SDG = Database["public"]["Tables"]["sdgs"]["Row"];
export type BudgetImport = Database["public"]["Tables"]["budget_imports"]["Row"];
export type BudgetLine = Database["public"]["Tables"]["budget_lines"]["Row"];
export type BudgetCodeSDGMapping = Database["public"]["Tables"]["budget_code_sdg_mapping"]["Row"];
export type SDGResult = Database["public"]["Tables"]["sdg_results"]["Row"];
export type CalculationLog = Database["public"]["Tables"]["calculation_logs"]["Row"];
export type ExportLog = Database["public"]["Tables"]["export_logs"]["Row"];
export type AISuggestion = Database["public"]["Tables"]["ai_suggestions"]["Row"];
export type AIFeedback = Database["public"]["Tables"]["ai_feedback"]["Row"];
