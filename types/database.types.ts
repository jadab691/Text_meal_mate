export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      tenants: {
        Row: {
          id: string;
          name: string;
          slug: string;
          plan_tier: "FREE" | "PRO" | "ENTERPRISE";
          subscription_status: "ACTIVE" | "PAST_DUE" | "CANCELLED" | "TRIALING";
          max_doctors: number;
          max_chambers: number;
          history_retention_days: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          plan_tier?: "FREE" | "PRO" | "ENTERPRISE";
          subscription_status?: "ACTIVE" | "PAST_DUE" | "CANCELLED" | "TRIALING";
          max_doctors?: number;
          max_chambers?: number;
          history_retention_days?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          slug?: string;
          plan_tier?: "FREE" | "PRO" | "ENTERPRISE";
          subscription_status?: "ACTIVE" | "PAST_DUE" | "CANCELLED" | "TRIALING";
          max_doctors?: number;
          max_chambers?: number;
          history_retention_days?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          id: string;
          tenant_id: string;
          name: string;
          email: string;
          phone: string | null;
          role: "ADMIN" | "DOCTOR" | "ASSISTANT" | "STAFF";
          avatar_url: string | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          tenant_id: string;
          name: string;
          email: string;
          phone?: string | null;
          role?: "ADMIN" | "DOCTOR" | "ASSISTANT" | "STAFF";
          avatar_url?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          tenant_id?: string;
          name?: string;
          email?: string;
          phone?: string | null;
          role?: "ADMIN" | "DOCTOR" | "ASSISTANT" | "STAFF";
          avatar_url?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "profiles_tenant_id_fkey";
            columns: ["tenant_id"];
            isOneToOne: false;
            referencedRelation: "tenants";
            referencedColumns: ["id"];
          }
        ];
      };
      doctors: {
        Row: {
          id: string;
          tenant_id: string;
          user_id: string | null;
          name: string;
          specialist: string;
          default_fee: number;
          phone: string | null;
          email: string | null;
          note: string | null;
          avatar_url: string | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          tenant_id: string;
          user_id?: string | null;
          name: string;
          specialist: string;
          default_fee?: number;
          phone?: string | null;
          email?: string | null;
          note?: string | null;
          avatar_url?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          tenant_id?: string;
          user_id?: string | null;
          name?: string;
          specialist?: string;
          default_fee?: number;
          phone?: string | null;
          email?: string | null;
          note?: string | null;
          avatar_url?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "doctors_tenant_id_fkey";
            columns: ["tenant_id"];
            isOneToOne: false;
            referencedRelation: "tenants";
            referencedColumns: ["id"];
          }
        ];
      };
      chambers: {
        Row: {
          id: string;
          tenant_id: string;
          name: string;
          address: string | null;
          phone: string | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          tenant_id: string;
          name: string;
          address?: string | null;
          phone?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          tenant_id?: string;
          name?: string;
          address?: string | null;
          phone?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "chambers_tenant_id_fkey";
            columns: ["tenant_id"];
            isOneToOne: false;
            referencedRelation: "tenants";
            referencedColumns: ["id"];
          }
        ];
      };
      doctor_chambers: {
        Row: {
          id: string;
          tenant_id: string;
          doctor_id: string;
          chamber_id: string;
          custom_fee: number | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          tenant_id: string;
          doctor_id: string;
          chamber_id: string;
          custom_fee?: number | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          tenant_id?: string;
          doctor_id?: string;
          chamber_id?: string;
          custom_fee?: number | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "doctor_chambers_tenant_id_fkey";
            columns: ["tenant_id"];
            isOneToOne: false;
            referencedRelation: "tenants";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "doctor_chambers_doctor_id_fkey";
            columns: ["doctor_id"];
            isOneToOne: false;
            referencedRelation: "doctors";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "doctor_chambers_chamber_id_fkey";
            columns: ["chamber_id"];
            isOneToOne: false;
            referencedRelation: "chambers";
            referencedColumns: ["id"];
          }
        ];
      };
      doctor_schedules: {
        Row: {
          id: string;
          tenant_id: string;
          doctor_id: string;
          chamber_id: string;
          day_of_week: string;
          start_time: string;
          end_time: string;
          max_patients: number;
          is_enabled: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          tenant_id: string;
          doctor_id: string;
          chamber_id: string;
          day_of_week: string;
          start_time: string;
          end_time: string;
          max_patients?: number;
          is_enabled?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          tenant_id?: string;
          doctor_id?: string;
          chamber_id?: string;
          day_of_week?: string;
          start_time?: string;
          end_time?: string;
          max_patients?: number;
          is_enabled?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "doctor_schedules_tenant_id_fkey";
            columns: ["tenant_id"];
            isOneToOne: false;
            referencedRelation: "tenants";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "doctor_schedules_doctor_id_fkey";
            columns: ["doctor_id"];
            isOneToOne: false;
            referencedRelation: "doctors";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "doctor_schedules_chamber_id_fkey";
            columns: ["chamber_id"];
            isOneToOne: false;
            referencedRelation: "chambers";
            referencedColumns: ["id"];
          }
        ];
      };
      patients: {
        Row: {
          id: string;
          tenant_id: string;
          name: string;
          phone: string;
          age: number | null;
          gender: "Male" | "Female" | "Other" | null;
          note: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          tenant_id: string;
          name: string;
          phone: string;
          age?: number | null;
          gender?: "Male" | "Female" | "Other" | null;
          note?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          tenant_id?: string;
          name?: string;
          phone?: string;
          age?: number | null;
          gender?: "Male" | "Female" | "Other" | null;
          note?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "patients_tenant_id_fkey";
            columns: ["tenant_id"];
            isOneToOne: false;
            referencedRelation: "tenants";
            referencedColumns: ["id"];
          }
        ];
      };
      appointments: {
        Row: {
          id: string;
          tenant_id: string;
          doctor_id: string;
          chamber_id: string;
          patient_id: string;
          appointment_date: string;
          appointment_time: string | null;
          serial_number: number;
          queue_order: number;
          status: "Waiting" | "Running" | "Completed" | "Absent" | "FeesGiven" | "Missed";
          fee: number;
          is_fee_collected: boolean;
          payment_method: string | null;
          elapsed_seconds: number;
          consultation_start_time: string | null;
          consultation_end_time: string | null;
          note: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          tenant_id: string;
          doctor_id: string;
          chamber_id: string;
          patient_id: string;
          appointment_date: string;
          appointment_time?: string | null;
          serial_number: number;
          queue_order: number;
          status?: "Waiting" | "Running" | "Completed" | "Absent" | "FeesGiven" | "Missed";
          fee?: number;
          is_fee_collected?: boolean;
          payment_method?: string | null;
          elapsed_seconds?: number;
          consultation_start_time?: string | null;
          consultation_end_time?: string | null;
          note?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          tenant_id?: string;
          doctor_id?: string;
          chamber_id?: string;
          patient_id?: string;
          appointment_date?: string;
          appointment_time?: string | null;
          serial_number?: number;
          queue_order?: number;
          status?: "Waiting" | "Running" | "Completed" | "Absent" | "FeesGiven" | "Missed";
          fee?: number;
          is_fee_collected?: boolean;
          payment_method?: string | null;
          elapsed_seconds?: number;
          consultation_start_time?: string | null;
          consultation_end_time?: string | null;
          note?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "appointments_tenant_id_fkey";
            columns: ["tenant_id"];
            isOneToOne: false;
            referencedRelation: "tenants";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "appointments_doctor_id_fkey";
            columns: ["doctor_id"];
            isOneToOne: false;
            referencedRelation: "doctors";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "appointments_chamber_id_fkey";
            columns: ["chamber_id"];
            isOneToOne: false;
            referencedRelation: "chambers";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "appointments_patient_id_fkey";
            columns: ["patient_id"];
            isOneToOne: false;
            referencedRelation: "patients";
            referencedColumns: ["id"];
          }
        ];
      };
      consultation_logs: {
        Row: {
          id: string;
          tenant_id: string;
          appointment_id: string;
          started_at: string;
          ended_at: string | null;
          duration_seconds: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          tenant_id: string;
          appointment_id: string;
          started_at: string;
          ended_at?: string | null;
          duration_seconds?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          tenant_id?: string;
          appointment_id?: string;
          started_at?: string;
          ended_at?: string | null;
          duration_seconds?: number;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "consultation_logs_tenant_id_fkey";
            columns: ["tenant_id"];
            isOneToOne: false;
            referencedRelation: "tenants";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "consultation_logs_appointment_id_fkey";
            columns: ["appointment_id"];
            isOneToOne: false;
            referencedRelation: "appointments";
            referencedColumns: ["id"];
          }
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      auth_tenant_id: {
        Args: Record<PropertyKey, never>;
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
