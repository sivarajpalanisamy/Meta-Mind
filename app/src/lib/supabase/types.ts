export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      ad_accounts: {
        Row: {
          access_token: string
          account_name: string | null
          auth_method: Database["public"]["Enums"]["auth_method"] | null
          created_at: string | null
          currency: string | null
          id: string
          last_error: string | null
          last_synced_at: string | null
          meta_account_id: string
          next_sync_at: string | null
          nickname: string | null
          status: Database["public"]["Enums"]["account_status"] | null
          sync_enabled: boolean | null
          sync_schedule: string | null
          sync_timezone: string | null
          timezone: string | null
          token_expires_at: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          access_token: string
          account_name?: string | null
          auth_method?: Database["public"]["Enums"]["auth_method"] | null
          created_at?: string | null
          currency?: string | null
          id?: string
          last_error?: string | null
          last_synced_at?: string | null
          meta_account_id: string
          next_sync_at?: string | null
          nickname?: string | null
          status?: Database["public"]["Enums"]["account_status"] | null
          sync_enabled?: boolean | null
          sync_schedule?: string | null
          sync_timezone?: string | null
          timezone?: string | null
          token_expires_at?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          access_token?: string
          account_name?: string | null
          auth_method?: Database["public"]["Enums"]["auth_method"] | null
          created_at?: string | null
          currency?: string | null
          id?: string
          last_error?: string | null
          last_synced_at?: string | null
          meta_account_id?: string
          next_sync_at?: string | null
          nickname?: string | null
          status?: Database["public"]["Enums"]["account_status"] | null
          sync_enabled?: boolean | null
          sync_schedule?: string | null
          sync_timezone?: string | null
          timezone?: string | null
          token_expires_at?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      metrics_snapshot: {
        Row: {
          ad_account_id: string
          ad_sets_count: number | null
          ads_count: number | null
          campaigns_count: number | null
          clicks: number | null
          conversion_value: number | null
          conversions: number | null
          cpa: number | null
          cpc: number | null
          cpm: number | null
          created_at: string | null
          ctr: number | null
          date: string
          fetched_at: string | null
          frequency: number | null
          id: string
          impressions: number | null
          reach: number | null
          roas: number | null
          spend: number | null
          updated_at: string | null
        }
        Insert: {
          ad_account_id: string
          ad_sets_count?: number | null
          ads_count?: number | null
          campaigns_count?: number | null
          clicks?: number | null
          conversion_value?: number | null
          conversions?: number | null
          cpa?: number | null
          cpc?: number | null
          cpm?: number | null
          created_at?: string | null
          ctr?: number | null
          date: string
          fetched_at?: string | null
          frequency?: number | null
          id?: string
          impressions?: number | null
          reach?: number | null
          roas?: number | null
          spend?: number | null
          updated_at?: string | null
        }
        Update: {
          ad_account_id?: string
          ad_sets_count?: number | null
          ads_count?: number | null
          campaigns_count?: number | null
          clicks?: number | null
          conversion_value?: number | null
          conversions?: number | null
          cpa?: number | null
          cpc?: number | null
          cpm?: number | null
          created_at?: string | null
          ctr?: number | null
          date?: string
          fetched_at?: string | null
          frequency?: number | null
          id?: string
          impressions?: number | null
          reach?: number | null
          roas?: number | null
          spend?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "metrics_snapshot_ad_account_id_fkey"
            columns: ["ad_account_id"]
            isOneToOne: false
            referencedRelation: "ad_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      sync_logs: {
        Row: {
          ad_account_id: string
          completed_at: string | null
          created_at: string | null
          date_range_end: string | null
          date_range_start: string | null
          error_code: string | null
          error_message: string | null
          id: string
          records_synced: number | null
          started_at: string | null
          status: Database["public"]["Enums"]["sync_status"] | null
          triggered_by: string | null
        }
        Insert: {
          ad_account_id: string
          completed_at?: string | null
          created_at?: string | null
          date_range_end?: string | null
          date_range_start?: string | null
          error_code?: string | null
          error_message?: string | null
          id?: string
          records_synced?: number | null
          started_at?: string | null
          status?: Database["public"]["Enums"]["sync_status"] | null
          triggered_by?: string | null
        }
        Update: {
          ad_account_id?: string
          completed_at?: string | null
          created_at?: string | null
          date_range_end?: string | null
          date_range_start?: string | null
          error_code?: string | null
          error_message?: string | null
          id?: string
          records_synced?: number | null
          started_at?: string | null
          status?: Database["public"]["Enums"]["sync_status"] | null
          triggered_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sync_logs_ad_account_id_fkey"
            columns: ["ad_account_id"]
            isOneToOne: false
            referencedRelation: "ad_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      account_status: "active" | "disconnected" | "error" | "pending"
      auth_method: "oauth" | "manual"
      sync_status: "running" | "completed" | "failed"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

// Helper types for easier usage
export type AdAccount = Database["public"]["Tables"]["ad_accounts"]["Row"]
export type AdAccountInsert = Database["public"]["Tables"]["ad_accounts"]["Insert"]
export type AdAccountUpdate = Database["public"]["Tables"]["ad_accounts"]["Update"]

export type MetricsSnapshot = Database["public"]["Tables"]["metrics_snapshot"]["Row"]
export type MetricsSnapshotInsert = Database["public"]["Tables"]["metrics_snapshot"]["Insert"]
export type MetricsSnapshotUpdate = Database["public"]["Tables"]["metrics_snapshot"]["Update"]

export type SyncLog = Database["public"]["Tables"]["sync_logs"]["Row"]
export type SyncLogInsert = Database["public"]["Tables"]["sync_logs"]["Insert"]
export type SyncLogUpdate = Database["public"]["Tables"]["sync_logs"]["Update"]

export type AccountStatus = Database["public"]["Enums"]["account_status"]
export type AuthMethod = Database["public"]["Enums"]["auth_method"]
export type SyncStatus = Database["public"]["Enums"]["sync_status"]

// Sync schedule type for convenience
export type SyncScheduleFrequency = "hourly" | "6_hours" | "12_hours" | "daily"
