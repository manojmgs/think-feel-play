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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      age_band_history: {
        Row: {
          changed_at: string
          child_profile_id: string
          created_at: string | null
          direction: string
          from_band: string | null
          from_bloom: string | null
          id: string
          reason: string | null
          session_id: string | null
          to_band: string
          to_bloom: string
        }
        Insert: {
          changed_at?: string
          child_profile_id: string
          created_at?: string | null
          direction: string
          from_band?: string | null
          from_bloom?: string | null
          id?: string
          reason?: string | null
          session_id?: string | null
          to_band: string
          to_bloom: string
        }
        Update: {
          changed_at?: string
          child_profile_id?: string
          created_at?: string | null
          direction?: string
          from_band?: string | null
          from_bloom?: string | null
          id?: string
          reason?: string | null
          session_id?: string | null
          to_band?: string
          to_bloom?: string
        }
        Relationships: [
          {
            foreignKeyName: "age_band_history_child_profile_id_fkey"
            columns: ["child_profile_id"]
            isOneToOne: false
            referencedRelation: "child_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_logs: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string | null
          id: string
          impersonating_id: string | null
          ip_hash: string | null
          payload: Json | null
          target_id: string | null
          target_type: string | null
        }
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string | null
          id?: string
          impersonating_id?: string | null
          ip_hash?: string | null
          payload?: Json | null
          target_id?: string | null
          target_type?: string | null
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string | null
          id?: string
          impersonating_id?: string | null
          ip_hash?: string | null
          payload?: Json | null
          target_id?: string | null
          target_type?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "audit_logs_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "audit_logs_impersonating_id_fkey"
            columns: ["impersonating_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      child_profiles: {
        Row: {
          age_band: string
          avatar_url: string | null
          created_at: string | null
          current_bloom_level: string
          date_of_birth: string | null
          deleted_at: string | null
          id: string
          is_minor: boolean
          nickname: string
          owner_profile_id: string
          preferred_language: string | null
          regulation_score: number | null
          session_count: number | null
        }
        Insert: {
          age_band?: string
          avatar_url?: string | null
          created_at?: string | null
          current_bloom_level?: string
          date_of_birth?: string | null
          deleted_at?: string | null
          id?: string
          is_minor?: boolean
          nickname: string
          owner_profile_id: string
          preferred_language?: string | null
          regulation_score?: number | null
          session_count?: number | null
        }
        Update: {
          age_band?: string
          avatar_url?: string | null
          created_at?: string | null
          current_bloom_level?: string
          date_of_birth?: string | null
          deleted_at?: string | null
          id?: string
          is_minor?: boolean
          nickname?: string
          owner_profile_id?: string
          preferred_language?: string | null
          regulation_score?: number | null
          session_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "child_profiles_owner_profile_id_fkey"
            columns: ["owner_profile_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      class_join_requests: {
        Row: {
          child_profile_id: string
          class_id: string
          created_at: string
          id: string
          parent_profile_id: string
          resolved_at: string | null
          status: string
          teacher_note: string | null
        }
        Insert: {
          child_profile_id: string
          class_id: string
          created_at?: string
          id?: string
          parent_profile_id: string
          resolved_at?: string | null
          status?: string
          teacher_note?: string | null
        }
        Update: {
          child_profile_id?: string
          class_id?: string
          created_at?: string
          id?: string
          parent_profile_id?: string
          resolved_at?: string | null
          status?: string
          teacher_note?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "class_join_requests_child_profile_id_fkey"
            columns: ["child_profile_id"]
            isOneToOne: false
            referencedRelation: "child_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "class_join_requests_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "class_join_requests_parent_profile_id_fkey"
            columns: ["parent_profile_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      class_memberships: {
        Row: {
          child_profile_id: string
          class_id: string
          id: string
          joined_at: string | null
          removed_at: string | null
          share_full_history: boolean
        }
        Insert: {
          child_profile_id: string
          class_id: string
          id?: string
          joined_at?: string | null
          removed_at?: string | null
          share_full_history?: boolean
        }
        Update: {
          child_profile_id?: string
          class_id?: string
          id?: string
          joined_at?: string | null
          removed_at?: string | null
          share_full_history?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "class_memberships_child_profile_id_fkey"
            columns: ["child_profile_id"]
            isOneToOne: false
            referencedRelation: "child_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "class_memberships_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
        ]
      }
      classes: {
        Row: {
          age_band: string | null
          created_at: string | null
          deleted_at: string | null
          id: string
          is_active: boolean
          join_code: string
          name: string
          school_id: string | null
          teacher_profile_id: string
        }
        Insert: {
          age_band?: string | null
          created_at?: string | null
          deleted_at?: string | null
          id?: string
          is_active?: boolean
          join_code: string
          name: string
          school_id?: string | null
          teacher_profile_id: string
        }
        Update: {
          age_band?: string | null
          created_at?: string | null
          deleted_at?: string | null
          id?: string
          is_active?: boolean
          join_code?: string
          name?: string
          school_id?: string | null
          teacher_profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "classes_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "classes_teacher_profile_id_fkey"
            columns: ["teacher_profile_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      consent_records: {
        Row: {
          accepted: boolean | null
          accepted_at: string | null
          auth_user_id: string
          consent_document_url: string | null
          consent_hash: string | null
          consent_type: string
          consent_version: string | null
          created_at: string | null
          given_in_ftue: boolean | null
          id: string
          ip_address: unknown
          persona_role: string
          rejected_at: string | null
          updated_at: string | null
          user_agent: string | null
        }
        Insert: {
          accepted?: boolean | null
          accepted_at?: string | null
          auth_user_id: string
          consent_document_url?: string | null
          consent_hash?: string | null
          consent_type: string
          consent_version?: string | null
          created_at?: string | null
          given_in_ftue?: boolean | null
          id?: string
          ip_address?: unknown
          persona_role: string
          rejected_at?: string | null
          updated_at?: string | null
          user_agent?: string | null
        }
        Update: {
          accepted?: boolean | null
          accepted_at?: string | null
          auth_user_id?: string
          consent_document_url?: string | null
          consent_hash?: string | null
          consent_type?: string
          consent_version?: string | null
          created_at?: string | null
          given_in_ftue?: boolean | null
          id?: string
          ip_address?: unknown
          persona_role?: string
          rejected_at?: string | null
          updated_at?: string | null
          user_agent?: string | null
        }
        Relationships: []
      }
      content_roots: {
        Row: {
          base_root_id: string | null
          canonical_locale: string
          content_key: string | null
          content_kind: string
          created_at: string
          id: string
          module_id: string
          owner_id: string | null
          owner_type: string
          tenant_id: string | null
          updated_at: string
          visibility: string
        }
        Insert: {
          base_root_id?: string | null
          canonical_locale: string
          content_key?: string | null
          content_kind: string
          created_at?: string
          id?: string
          module_id: string
          owner_id?: string | null
          owner_type: string
          tenant_id?: string | null
          updated_at?: string
          visibility: string
        }
        Update: {
          base_root_id?: string | null
          canonical_locale?: string
          content_key?: string | null
          content_kind?: string
          created_at?: string
          id?: string
          module_id?: string
          owner_id?: string | null
          owner_type?: string
          tenant_id?: string | null
          updated_at?: string
          visibility?: string
        }
        Relationships: [
          {
            foreignKeyName: "content_roots_base_root_id_fkey"
            columns: ["base_root_id"]
            isOneToOne: false
            referencedRelation: "content_roots"
            referencedColumns: ["id"]
          },
        ]
      }
      content_versions: {
        Row: {
          age_band: string | null
          created_at: string
          difficulty: string | null
          generator_model: string | null
          id: string
          lineage_components: Json | null
          lineage_kind: string
          lineage_note: string | null
          locale: string
          override_of_version_id: string | null
          parent_version_id: string | null
          payload: Json
          priority: number
          provenance_created_at: string
          provenance_created_by_id: string | null
          provenance_origin: string
          publication_note: string | null
          publication_state: string
          published_at: string | null
          published_by_id: string | null
          root_id: string
          set_index: number | null
          source_version_id: string | null
          sub_skill_id: string | null
          translated_at: string | null
          translation_completeness: string | null
          translation_note: string | null
          translation_reviewed_at: string | null
          translation_reviewed_by_id: string | null
          translator_id: string | null
          translator_role: string | null
          updated_at: string
          workflow_last_edited_at: string | null
          workflow_last_edited_by_id: string | null
          workflow_review_note: string | null
          workflow_state: string
        }
        Insert: {
          age_band?: string | null
          created_at?: string
          difficulty?: string | null
          generator_model?: string | null
          id?: string
          lineage_components?: Json | null
          lineage_kind: string
          lineage_note?: string | null
          locale: string
          override_of_version_id?: string | null
          parent_version_id?: string | null
          payload: Json
          priority?: number
          provenance_created_at?: string
          provenance_created_by_id?: string | null
          provenance_origin: string
          publication_note?: string | null
          publication_state?: string
          published_at?: string | null
          published_by_id?: string | null
          root_id: string
          set_index?: number | null
          source_version_id?: string | null
          sub_skill_id?: string | null
          translated_at?: string | null
          translation_completeness?: string | null
          translation_note?: string | null
          translation_reviewed_at?: string | null
          translation_reviewed_by_id?: string | null
          translator_id?: string | null
          translator_role?: string | null
          updated_at?: string
          workflow_last_edited_at?: string | null
          workflow_last_edited_by_id?: string | null
          workflow_review_note?: string | null
          workflow_state?: string
        }
        Update: {
          age_band?: string | null
          created_at?: string
          difficulty?: string | null
          generator_model?: string | null
          id?: string
          lineage_components?: Json | null
          lineage_kind?: string
          lineage_note?: string | null
          locale?: string
          override_of_version_id?: string | null
          parent_version_id?: string | null
          payload?: Json
          priority?: number
          provenance_created_at?: string
          provenance_created_by_id?: string | null
          provenance_origin?: string
          publication_note?: string | null
          publication_state?: string
          published_at?: string | null
          published_by_id?: string | null
          root_id?: string
          set_index?: number | null
          source_version_id?: string | null
          sub_skill_id?: string | null
          translated_at?: string | null
          translation_completeness?: string | null
          translation_note?: string | null
          translation_reviewed_at?: string | null
          translation_reviewed_by_id?: string | null
          translator_id?: string | null
          translator_role?: string | null
          updated_at?: string
          workflow_last_edited_at?: string | null
          workflow_last_edited_by_id?: string | null
          workflow_review_note?: string | null
          workflow_state?: string
        }
        Relationships: [
          {
            foreignKeyName: "content_versions_override_of_version_id_fkey"
            columns: ["override_of_version_id"]
            isOneToOne: false
            referencedRelation: "content_versions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "content_versions_parent_version_id_fkey"
            columns: ["parent_version_id"]
            isOneToOne: false
            referencedRelation: "content_versions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "content_versions_root_id_fkey"
            columns: ["root_id"]
            isOneToOne: false
            referencedRelation: "content_roots"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "content_versions_source_version_id_fkey"
            columns: ["source_version_id"]
            isOneToOne: false
            referencedRelation: "content_versions"
            referencedColumns: ["id"]
          },
        ]
      }
      demo_analytics: {
        Row: {
          age_band: string
          child_nickname: string
          converted: boolean
          country_code: string | null
          created_at: string
          cross_device_consent: boolean
          demo_type: string
          device_type: string
          duration_seconds: number
          id: string
          language: string
          marketing_consent: boolean
          questions_answered: number
          reached_conversion: boolean
          reached_insight: boolean
          session_token: string
          skills_explored: string[]
          updated_at: string
        }
        Insert: {
          age_band: string
          child_nickname: string
          converted?: boolean
          country_code?: string | null
          created_at?: string
          cross_device_consent?: boolean
          demo_type?: string
          device_type?: string
          duration_seconds?: number
          id?: string
          language?: string
          marketing_consent?: boolean
          questions_answered?: number
          reached_conversion?: boolean
          reached_insight?: boolean
          session_token: string
          skills_explored?: string[]
          updated_at?: string
        }
        Update: {
          age_band?: string
          child_nickname?: string
          converted?: boolean
          country_code?: string | null
          created_at?: string
          cross_device_consent?: boolean
          demo_type?: string
          device_type?: string
          duration_seconds?: number
          id?: string
          language?: string
          marketing_consent?: boolean
          questions_answered?: number
          reached_conversion?: boolean
          reached_insight?: boolean
          session_token?: string
          skills_explored?: string[]
          updated_at?: string
        }
        Relationships: []
      }
      demo_sessions: {
        Row: {
          age_band: string | null
          analytics_id: string | null
          answers: Json | null
          child_nickname: string | null
          country_code: string | null
          created_at: string | null
          cross_device_consent: boolean
          demo_token: string
          demo_type: string
          device_type: string
          email: string | null
          expires_at: string
          id: string
          insight_generated: string | null
          language: string
          marketing_consent: boolean
          migrated_at: string | null
          migrated_to_profile_id: string | null
          questions_answered: number
          session_token: string | null
          updated_at: string
        }
        Insert: {
          age_band?: string | null
          analytics_id?: string | null
          answers?: Json | null
          child_nickname?: string | null
          country_code?: string | null
          created_at?: string | null
          cross_device_consent?: boolean
          demo_token: string
          demo_type?: string
          device_type?: string
          email?: string | null
          expires_at: string
          id?: string
          insight_generated?: string | null
          language?: string
          marketing_consent?: boolean
          migrated_at?: string | null
          migrated_to_profile_id?: string | null
          questions_answered?: number
          session_token?: string | null
          updated_at?: string
        }
        Update: {
          age_band?: string | null
          analytics_id?: string | null
          answers?: Json | null
          child_nickname?: string | null
          country_code?: string | null
          created_at?: string | null
          cross_device_consent?: boolean
          demo_token?: string
          demo_type?: string
          device_type?: string
          email?: string | null
          expires_at?: string
          id?: string
          insight_generated?: string | null
          language?: string
          marketing_consent?: boolean
          migrated_at?: string | null
          migrated_to_profile_id?: string | null
          questions_answered?: number
          session_token?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "demo_sessions_migrated_to_profile_id_fkey"
            columns: ["migrated_to_profile_id"]
            isOneToOne: false
            referencedRelation: "child_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      feature_flags: {
        Row: {
          description: string | null
          enabled: boolean
          key: string
          updated_at: string | null
          updated_by: string | null
        }
        Insert: {
          description?: string | null
          enabled?: boolean
          key: string
          updated_at?: string | null
          updated_by?: string | null
        }
        Update: {
          description?: string | null
          enabled?: boolean
          key?: string
          updated_at?: string | null
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "feature_flags_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      ftue_state: {
        Row: {
          age_group: string | null
          auth_user_id: string
          avatar_config: Json | null
          completed_at: string | null
          created_at: string | null
          id: string
          kid_age: number | null
          kid_name: string | null
          language: string | null
          last_synced_at: string | null
          parent_consent_version: string | null
          parent_email: string | null
          parent_name: string | null
          parent_pin_set: boolean | null
          role: string
          school_code: string | null
          sync_status: string | null
          teacher_email: string | null
          teacher_institution: string | null
          teacher_name: string | null
          teacher_path: string | null
          updated_at: string | null
        }
        Insert: {
          age_group?: string | null
          auth_user_id: string
          avatar_config?: Json | null
          completed_at?: string | null
          created_at?: string | null
          id?: string
          kid_age?: number | null
          kid_name?: string | null
          language?: string | null
          last_synced_at?: string | null
          parent_consent_version?: string | null
          parent_email?: string | null
          parent_name?: string | null
          parent_pin_set?: boolean | null
          role: string
          school_code?: string | null
          sync_status?: string | null
          teacher_email?: string | null
          teacher_institution?: string | null
          teacher_name?: string | null
          teacher_path?: string | null
          updated_at?: string | null
        }
        Update: {
          age_group?: string | null
          auth_user_id?: string
          avatar_config?: Json | null
          completed_at?: string | null
          created_at?: string | null
          id?: string
          kid_age?: number | null
          kid_name?: string | null
          language?: string | null
          last_synced_at?: string | null
          parent_consent_version?: string | null
          parent_email?: string | null
          parent_name?: string | null
          parent_pin_set?: boolean | null
          role?: string
          school_code?: string | null
          sync_status?: string | null
          teacher_email?: string | null
          teacher_institution?: string | null
          teacher_name?: string | null
          teacher_path?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      ftue_sync_queue: {
        Row: {
          auth_user_id: string
          created_at: string | null
          entity_id: string | null
          entity_type: string
          id: string
          last_error: string | null
          last_retry_at: string | null
          next_retry_at: string | null
          operation_type: string
          payload: Json
          retry_count: number | null
        }
        Insert: {
          auth_user_id: string
          created_at?: string | null
          entity_id?: string | null
          entity_type: string
          id?: string
          last_error?: string | null
          last_retry_at?: string | null
          next_retry_at?: string | null
          operation_type: string
          payload: Json
          retry_count?: number | null
        }
        Update: {
          auth_user_id?: string
          created_at?: string | null
          entity_id?: string | null
          entity_type?: string
          id?: string
          last_error?: string | null
          last_retry_at?: string | null
          next_retry_at?: string | null
          operation_type?: string
          payload?: Json
          retry_count?: number | null
        }
        Relationships: []
      }
      mastery_records: {
        Row: {
          accuracy_last_3: number | null
          average_score: number
          bloom_level: string
          child_profile_id: string
          id: string
          last_answered_at: string
          last_seen_at: string | null
          mastery_state: string
          mastery_status: string
          next_review_at: string | null
          session_count: number
          sub_skill: string
          total_attempts: number
          updated_at: string | null
        }
        Insert: {
          accuracy_last_3?: number | null
          average_score?: number
          bloom_level: string
          child_profile_id: string
          id?: string
          last_answered_at?: string
          last_seen_at?: string | null
          mastery_state?: string
          mastery_status?: string
          next_review_at?: string | null
          session_count?: number
          sub_skill: string
          total_attempts?: number
          updated_at?: string | null
        }
        Update: {
          accuracy_last_3?: number | null
          average_score?: number
          bloom_level?: string
          child_profile_id?: string
          id?: string
          last_answered_at?: string
          last_seen_at?: string | null
          mastery_state?: string
          mastery_status?: string
          next_review_at?: string | null
          session_count?: number
          sub_skill?: string
          total_attempts?: number
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "mastery_records_child_profile_id_fkey"
            columns: ["child_profile_id"]
            isOneToOne: false
            referencedRelation: "child_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      mastery_snapshots: {
        Row: {
          accuracy_last_3: number | null
          age_band: string
          bloom_level: string
          child_profile_id: string
          id: string
          mastery_state: string
          session_count: number
          session_id: string
          sub_skill: string
          taken_at: string
        }
        Insert: {
          accuracy_last_3?: number | null
          age_band: string
          bloom_level: string
          child_profile_id: string
          id?: string
          mastery_state: string
          session_count?: number
          session_id: string
          sub_skill: string
          taken_at?: string
        }
        Update: {
          accuracy_last_3?: number | null
          age_band?: string
          bloom_level?: string
          child_profile_id?: string
          id?: string
          mastery_state?: string
          session_count?: number
          session_id?: string
          sub_skill?: string
          taken_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "mastery_snapshots_child_profile_id_fkey"
            columns: ["child_profile_id"]
            isOneToOne: false
            referencedRelation: "child_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          action_url: string | null
          body_key: string | null
          created_at: string
          id: string
          is_read: boolean
          payload: Json | null
          profile_id: string
          read_at: string | null
          title_key: string
          type: string
        }
        Insert: {
          action_url?: string | null
          body_key?: string | null
          created_at?: string
          id?: string
          is_read?: boolean
          payload?: Json | null
          profile_id: string
          read_at?: string | null
          title_key: string
          type: string
        }
        Update: {
          action_url?: string | null
          body_key?: string | null
          created_at?: string
          id?: string
          is_read?: boolean
          payload?: Json | null
          profile_id?: string
          read_at?: string | null
          title_key?: string
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      organisations: {
        Row: {
          admin_profile_id: string | null
          country_code: string | null
          created_at: string | null
          data_residency: string
          deleted_at: string | null
          id: string
          is_active: boolean
          name: string
          plan: string
          slug: string
        }
        Insert: {
          admin_profile_id?: string | null
          country_code?: string | null
          created_at?: string | null
          data_residency?: string
          deleted_at?: string | null
          id?: string
          is_active?: boolean
          name: string
          plan?: string
          slug: string
        }
        Update: {
          admin_profile_id?: string | null
          country_code?: string | null
          created_at?: string | null
          data_residency?: string
          deleted_at?: string | null
          id?: string
          is_active?: boolean
          name?: string
          plan?: string
          slug?: string
        }
        Relationships: [
          {
            foreignKeyName: "organisations_admin_profile_id_fkey"
            columns: ["admin_profile_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      pending_consents: {
        Row: {
          consent_data: Json
          created_at: string | null
          email: string
          expires_at: string | null
          id: string
          linked_user_id: string | null
        }
        Insert: {
          consent_data: Json
          created_at?: string | null
          email: string
          expires_at?: string | null
          id?: string
          linked_user_id?: string | null
        }
        Update: {
          consent_data?: Json
          created_at?: string | null
          email?: string
          expires_at?: string | null
          id?: string
          linked_user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pending_consents_linked_user_id_fkey"
            columns: ["linked_user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      schema_migrations: {
        Row: {
          applied_at: string
          filename: string
          id: number
        }
        Insert: {
          applied_at?: string
          filename: string
          id?: number
        }
        Update: {
          applied_at?: string
          filename?: string
          id?: number
        }
        Relationships: []
      }
      school_memberships: {
        Row: {
          id: string
          joined_at: string | null
          parent_benefit_granted: boolean
          school_id: string
          status: string
          teacher_profile_id: string
        }
        Insert: {
          id?: string
          joined_at?: string | null
          parent_benefit_granted?: boolean
          school_id: string
          status?: string
          teacher_profile_id: string
        }
        Update: {
          id?: string
          joined_at?: string | null
          parent_benefit_granted?: boolean
          school_id?: string
          status?: string
          teacher_profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "school_memberships_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "school_memberships_teacher_profile_id_fkey"
            columns: ["teacher_profile_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      schools: {
        Row: {
          country_code: string | null
          created_at: string | null
          deleted_at: string | null
          id: string
          invite_code: string | null
          is_active: boolean
          name: string
          org_id: string | null
          pilot_ends_at: string | null
          plan: string
          staff_parent_benefit_enabled: boolean
          student_count: number | null
          teacher_count: number | null
        }
        Insert: {
          country_code?: string | null
          created_at?: string | null
          deleted_at?: string | null
          id?: string
          invite_code?: string | null
          is_active?: boolean
          name: string
          org_id?: string | null
          pilot_ends_at?: string | null
          plan?: string
          staff_parent_benefit_enabled?: boolean
          student_count?: number | null
          teacher_count?: number | null
        }
        Update: {
          country_code?: string | null
          created_at?: string | null
          deleted_at?: string | null
          id?: string
          invite_code?: string | null
          is_active?: boolean
          name?: string
          org_id?: string | null
          pilot_ends_at?: string | null
          plan?: string
          staff_parent_benefit_enabled?: boolean
          student_count?: number | null
          teacher_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "schools_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
        ]
      }
      session_answers: {
        Row: {
          age_band_at_time: string | null
          answered_at: string | null
          bloom_level: string
          child_profile_id: string | null
          choice_id: string | null
          class_id: string | null
          competency_id: string | null
          context: string | null
          emotional_proximity: string | null
          helpfulness_score: number
          id: string
          perspective: string | null
          question_id: string
          reflection_exit: string | null
          reflection_gate_fired: boolean | null
          regulation_required: boolean | null
          session_id: string
          skill: string
          source: string | null
          sub_skill: string
          time_spent_ms: number | null
        }
        Insert: {
          age_band_at_time?: string | null
          answered_at?: string | null
          bloom_level: string
          child_profile_id?: string | null
          choice_id?: string | null
          class_id?: string | null
          competency_id?: string | null
          context?: string | null
          emotional_proximity?: string | null
          helpfulness_score: number
          id?: string
          perspective?: string | null
          question_id: string
          reflection_exit?: string | null
          reflection_gate_fired?: boolean | null
          regulation_required?: boolean | null
          session_id: string
          skill: string
          source?: string | null
          sub_skill: string
          time_spent_ms?: number | null
        }
        Update: {
          age_band_at_time?: string | null
          answered_at?: string | null
          bloom_level?: string
          child_profile_id?: string | null
          choice_id?: string | null
          class_id?: string | null
          competency_id?: string | null
          context?: string | null
          emotional_proximity?: string | null
          helpfulness_score?: number
          id?: string
          perspective?: string | null
          question_id?: string
          reflection_exit?: string | null
          reflection_gate_fired?: boolean | null
          regulation_required?: boolean | null
          session_id?: string
          skill?: string
          source?: string | null
          sub_skill?: string
          time_spent_ms?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "session_answers_child_profile_id_fkey"
            columns: ["child_profile_id"]
            isOneToOne: false
            referencedRelation: "child_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "session_answers_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
        ]
      }
      subscription_events: {
        Row: {
          amount_cents: number | null
          created_at: string
          currency: string | null
          event_type: string
          id: string
          interval: string | null
          payload: Json | null
          plan: string | null
          profile_id: string | null
          stripe_customer_id: string | null
          stripe_event_id: string | null
          stripe_subscription_id: string | null
        }
        Insert: {
          amount_cents?: number | null
          created_at?: string
          currency?: string | null
          event_type: string
          id?: string
          interval?: string | null
          payload?: Json | null
          plan?: string | null
          profile_id?: string | null
          stripe_customer_id?: string | null
          stripe_event_id?: string | null
          stripe_subscription_id?: string | null
        }
        Update: {
          amount_cents?: number | null
          created_at?: string
          currency?: string | null
          event_type?: string
          id?: string
          interval?: string | null
          payload?: Json | null
          plan?: string | null
          profile_id?: string | null
          stripe_customer_id?: string | null
          stripe_event_id?: string | null
          stripe_subscription_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "subscription_events_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_profiles: {
        Row: {
          active_role: string
          ai_insights_enabled: boolean
          auth_user_id: string | null
          billing_interval: string | null
          child_count: number | null
          country_code: string | null
          created_at: string | null
          deleted_at: string | null
          display_name: string | null
          email: string | null
          id: string
          last_child_added_at: string | null
          last_child_removed_at: string | null
          last_profile_sync_at: string | null
          org_id: string | null
          parent_profile_data: Json | null
          phone: string | null
          photo_url: string | null
          player_profile: Json | null
          preferred_language: string | null
          progress: Json | null
          roles: string[]
          school_id: string | null
          subscription_expires_at: string | null
          subscription_plan: string | null
          subscription_status: string
          trial_ends_at: string | null
          trial_started_at: string | null
          updated_at: string | null
        }
        Insert: {
          active_role?: string
          ai_insights_enabled?: boolean
          auth_user_id?: string | null
          billing_interval?: string | null
          child_count?: number | null
          country_code?: string | null
          created_at?: string | null
          deleted_at?: string | null
          display_name?: string | null
          email?: string | null
          id?: string
          last_child_added_at?: string | null
          last_child_removed_at?: string | null
          last_profile_sync_at?: string | null
          org_id?: string | null
          parent_profile_data?: Json | null
          phone?: string | null
          photo_url?: string | null
          player_profile?: Json | null
          preferred_language?: string | null
          progress?: Json | null
          roles?: string[]
          school_id?: string | null
          subscription_expires_at?: string | null
          subscription_plan?: string | null
          subscription_status?: string
          trial_ends_at?: string | null
          trial_started_at?: string | null
          updated_at?: string | null
        }
        Update: {
          active_role?: string
          ai_insights_enabled?: boolean
          auth_user_id?: string | null
          billing_interval?: string | null
          child_count?: number | null
          country_code?: string | null
          created_at?: string | null
          deleted_at?: string | null
          display_name?: string | null
          email?: string | null
          id?: string
          last_child_added_at?: string | null
          last_child_removed_at?: string | null
          last_profile_sync_at?: string | null
          org_id?: string | null
          parent_profile_data?: Json | null
          phone?: string | null
          photo_url?: string | null
          player_profile?: Json | null
          preferred_language?: string | null
          progress?: Json | null
          roles?: string[]
          school_id?: string | null
          subscription_expires_at?: string | null
          subscription_plan?: string | null
          subscription_status?: string
          trial_ends_at?: string | null
          trial_started_at?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "user_profiles_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_profiles_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      current_user_is_teacher_of_class: {
        Args: { p_class_id: string }
        Returns: boolean
      }
      email_exists_for_ftue: { Args: { p_email: string }; Returns: boolean }
      ftue_complete_atomic: {
        Args: {
          p_auth_user_id: string
          p_child_data: Json
          p_display_name: string
        }
        Returns: Json
      }
      get_auth_user_profile_id: { Args: never; Returns: string }
      get_child_count_for_user: { Args: { user_id: string }; Returns: number }
      get_child_profile_ids_for_current_user: { Args: never; Returns: string[] }
      increment_child_session_count: {
        Args: { p_child_profile_id: string }
        Returns: undefined
      }
    }
    Enums: {
      [_ in never]: never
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
