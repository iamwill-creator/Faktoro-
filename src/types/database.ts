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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      clients: {
        Row: {
          address: string
          archived_at: string | null
          city: string
          contact_name: string
          country_code: string
          created_at: string
          email: string
          id: string
          name: string
          notes: string
          org_id: string
          phone: string
          tax_id: string
          updated_at: string
          build_client_snapshot: Json | null
        }
        ComputedFields: "build_client_snapshot"
        Insert: {
          address?: string
          archived_at?: string | null
          city?: string
          contact_name?: string
          country_code?: string
          created_at?: string
          email?: string
          id?: string
          name: string
          notes?: string
          org_id: string
          phone?: string
          tax_id?: string
          updated_at?: string
        }
        Update: {
          address?: string
          archived_at?: string | null
          city?: string
          contact_name?: string
          country_code?: string
          created_at?: string
          email?: string
          id?: string
          name?: string
          notes?: string
          org_id?: string
          phone?: string
          tax_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "clients_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      invoice_counters: {
        Row: {
          last_number: number
          org_id: string
          year: number
        }
        ComputedFields: never
        Insert: {
          last_number?: number
          org_id: string
          year: number
        }
        Update: {
          last_number?: number
          org_id?: string
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "invoice_counters_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      invoice_events: {
        Row: {
          actor_id: string | null
          created_at: string
          id: string
          invoice_id: string
          label: string
          org_id: string
          type: string
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          created_at?: string
          id?: string
          invoice_id: string
          label: string
          org_id: string
          type: string
        }
        Update: {
          actor_id?: string | null
          created_at?: string
          id?: string
          invoice_id?: string
          label?: string
          org_id?: string
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "invoice_events_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoice_events_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      invoice_items: {
        Row: {
          description: string
          id: string
          invoice_id: string
          line_subtotal: number
          org_id: string
          position: number
          product_id: string | null
          quantity: number
          tax_rate: number
          unit_price: number
        }
        ComputedFields: never
        Insert: {
          description: string
          id?: string
          invoice_id: string
          line_subtotal?: number
          org_id: string
          position?: number
          product_id?: string | null
          quantity: number
          tax_rate?: number
          unit_price: number
        }
        Update: {
          description?: string
          id?: string
          invoice_id?: string
          line_subtotal?: number
          org_id?: string
          position?: number
          product_id?: string | null
          quantity?: number
          tax_rate?: number
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "invoice_items_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoice_items_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoice_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      invoices: {
        Row: {
          amount_paid: number
          cancellation_reason: string | null
          cancelled_at: string | null
          client_id: string
          client_snapshot: NonNullable<Json>
          created_at: string
          created_by: string | null
          currency: string
          discount_amount: number
          discount_type: Database["public"]["Enums"]["discount_type"]
          discount_value: number
          due_date: string
          id: string
          issue_date: string
          issued_at: string | null
          notes: string
          number: string | null
          org_id: string
          org_snapshot: NonNullable<Json>
          paid_at: string | null
          public_link_enabled: boolean
          public_token: string | null
          replaced_by_invoice_id: string | null
          replaced_by_invoice_number: string | null
          replaces_invoice_id: string | null
          replaces_invoice_number: string | null
          status: Database["public"]["Enums"]["invoice_status"]
          subtotal: number
          tax_amount: number
          terms: string
          total: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount_paid?: number
          cancellation_reason?: string | null
          cancelled_at?: string | null
          client_id: string
          client_snapshot?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          currency?: string
          discount_amount?: number
          discount_type?: Database["public"]["Enums"]["discount_type"]
          discount_value?: number
          due_date?: string
          id?: string
          issue_date?: string
          issued_at?: string | null
          notes?: string
          number?: string | null
          org_id: string
          org_snapshot?: NonNullable<Json>
          paid_at?: string | null
          public_link_enabled?: boolean
          public_token?: string | null
          replaced_by_invoice_id?: string | null
          replaced_by_invoice_number?: string | null
          replaces_invoice_id?: string | null
          replaces_invoice_number?: string | null
          status?: Database["public"]["Enums"]["invoice_status"]
          subtotal?: number
          tax_amount?: number
          terms?: string
          total?: number
          updated_at?: string
        }
        Update: {
          amount_paid?: number
          cancellation_reason?: string | null
          cancelled_at?: string | null
          client_id?: string
          client_snapshot?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          currency?: string
          discount_amount?: number
          discount_type?: Database["public"]["Enums"]["discount_type"]
          discount_value?: number
          due_date?: string
          id?: string
          issue_date?: string
          issued_at?: string | null
          notes?: string
          number?: string | null
          org_id?: string
          org_snapshot?: NonNullable<Json>
          paid_at?: string | null
          public_link_enabled?: boolean
          public_token?: string | null
          replaced_by_invoice_id?: string | null
          replaced_by_invoice_number?: string | null
          replaces_invoice_id?: string | null
          replaces_invoice_number?: string | null
          status?: Database["public"]["Enums"]["invoice_status"]
          subtotal?: number
          tax_amount?: number
          terms?: string
          total?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "invoices_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_replaced_by_invoice_id_fkey"
            columns: ["replaced_by_invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_replaces_invoice_id_fkey"
            columns: ["replaces_invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      memberships: {
        Row: {
          created_at: string
          id: string
          org_id: string
          role: Database["public"]["Enums"]["org_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          org_id: string
          role?: Database["public"]["Enums"]["org_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          org_id?: string
          role?: Database["public"]["Enums"]["org_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "memberships_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      organizations: {
        Row: {
          address: string
          archived_at: string | null
          city: string
          country_code: string
          created_at: string
          currency: string
          default_notes: string
          default_payment_terms_days: number
          default_tax_rate: number
          default_terms: string
          email: string
          id: string
          invoice_prefix: string
          legal_name: string
          logo_url: string | null
          name: string
          payment_details: NonNullable<Json>
          phone: string
          rccm: string
          signature_name: string
          tax_id: string
          timezone: string
          updated_at: string
          build_org_snapshot: Json | null
        }
        ComputedFields: "build_org_snapshot"
        Insert: {
          address?: string
          archived_at?: string | null
          city?: string
          country_code?: string
          created_at?: string
          currency?: string
          default_notes?: string
          default_payment_terms_days?: number
          default_tax_rate?: number
          default_terms?: string
          email?: string
          id?: string
          invoice_prefix?: string
          legal_name?: string
          logo_url?: string | null
          name: string
          payment_details?: NonNullable<Json>
          phone?: string
          rccm?: string
          signature_name?: string
          tax_id?: string
          timezone?: string
          updated_at?: string
        }
        Update: {
          address?: string
          archived_at?: string | null
          city?: string
          country_code?: string
          created_at?: string
          currency?: string
          default_notes?: string
          default_payment_terms_days?: number
          default_tax_rate?: number
          default_terms?: string
          email?: string
          id?: string
          invoice_prefix?: string
          legal_name?: string
          logo_url?: string | null
          name?: string
          payment_details?: NonNullable<Json>
          phone?: string
          rccm?: string
          signature_name?: string
          tax_id?: string
          timezone?: string
          updated_at?: string
        }
        Relationships: []
      }
      payments: {
        Row: {
          amount: number
          created_at: string
          created_by: string | null
          id: string
          invoice_id: string
          method: Database["public"]["Enums"]["payment_method"]
          note: string
          org_id: string
          paid_on: string
          reference: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          created_by?: string | null
          id?: string
          invoice_id: string
          method?: Database["public"]["Enums"]["payment_method"]
          note?: string
          org_id: string
          paid_on?: string
          reference?: string
        }
        Update: {
          amount?: number
          created_at?: string
          created_by?: string | null
          id?: string
          invoice_id?: string
          method?: Database["public"]["Enums"]["payment_method"]
          note?: string
          org_id?: string
          paid_on?: string
          reference?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          archived_at: string | null
          created_at: string
          description: string
          id: string
          name: string
          org_id: string
          tax_rate: number
          unit: string
          unit_price: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          created_at?: string
          description?: string
          id?: string
          name: string
          org_id: string
          tax_rate?: number
          unit?: string
          unit_price?: number
          updated_at?: string
        }
        Update: {
          archived_at?: string | null
          created_at?: string
          description?: string
          id?: string
          name?: string
          org_id?: string
          tax_rate?: number
          unit?: string
          unit_price?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "products_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          email: string
          full_name: string
          id: string
          phone: string
          terms_accepted_at: string
          terms_version: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          email?: string
          full_name?: string
          id: string
          phone?: string
          terms_accepted_at?: string
          terms_version?: string
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          phone?: string
          terms_accepted_at?: string
          terms_version?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      build_client_snapshot: {
        Args: {
          p_client: Omit<
            Database["public"]["Tables"]["clients"]["Row"],
            Database["public"]["Tables"]["clients"]["ComputedFields"]
          >
        }
        Returns: Json
      }
      build_org_snapshot: {
        Args: {
          p_org: Omit<
            Database["public"]["Tables"]["organizations"]["Row"],
            Database["public"]["Tables"]["organizations"]["ComputedFields"]
          >
        }
        Returns: Json
      }
      cancel_invoice: {
        Args: { p_invoice_id: string; p_reason: string }
        Returns: undefined
      }
      create_organization: {
        Args: {
          p_address?: string
          p_city?: string
          p_country_code?: string
          p_currency?: string
          p_default_tax_rate?: number
          p_email?: string
          p_name: string
          p_phone?: string
          p_signature_name?: string
          p_timezone?: string
        }
        Returns: string
      }
      duplicate_invoice: {
        Args: { p_as_replacement?: boolean; p_invoice_id: string }
        Returns: string
      }
      get_next_invoice_number_preview: {
        Args: { p_org_id: string }
        Returns: string
      }
      get_public_invoice: { Args: { p_token: string }; Returns: Json }
      is_org_member: { Args: { p_org_id: string }; Returns: boolean }
      issue_invoice: {
        Args: { p_invoice_id: string }
        Returns: {
          id: string
          number: string
        }[]
      }
      mark_invoice_paid: {
        Args: { p_invoice_id: string }
        Returns: {
          id: string
          number: string
          status: Database["public"]["Enums"]["invoice_status"]
        }[]
      }
      record_payment: {
        Args: {
          p_amount: number
          p_invoice_id: string
          p_method: Database["public"]["Enums"]["payment_method"]
          p_note?: string
          p_paid_on: string
          p_reference?: string
        }
        Returns: string
      }
      rotate_public_token: { Args: { p_invoice_id: string }; Returns: string }
      save_invoice: {
        Args: {
          p_client_id: string
          p_discount_type: Database["public"]["Enums"]["discount_type"]
          p_discount_value: number
          p_due_date: string
          p_invoice_id?: string
          p_issue_date: string
          p_items: Json
          p_notes: string
          p_org_id: string
          p_replaces_invoice_id?: string
          p_terms: string
        }
        Returns: string
      }
      set_public_link: {
        Args: { p_enabled: boolean; p_invoice_id: string }
        Returns: undefined
      }
    }
    Enums: {
      discount_type: "none" | "percent" | "fixed"
      invoice_status: "draft" | "sent" | "partial" | "paid" | "cancelled"
      org_role: "owner" | "admin" | "member"
      payment_method:
        | "wave"
        | "orange_money"
        | "mtn_momo"
        | "moov_money"
        | "bank_transfer"
        | "cash"
        | "card"
        | "cheque"
        | "other"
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
      discount_type: ["none", "percent", "fixed"],
      invoice_status: ["draft", "sent", "partial", "paid", "cancelled"],
      org_role: ["owner", "admin", "member"],
      payment_method: [
        "wave",
        "orange_money",
        "mtn_momo",
        "moov_money",
        "bank_transfer",
        "cash",
        "card",
        "cheque",
        "other",
      ],
    },
  },
} as const
