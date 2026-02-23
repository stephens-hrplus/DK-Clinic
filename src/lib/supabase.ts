import { createClient } from '@supabase/supabase-js'

const supabaseUrl = (import.meta as any).env.VITE_SUPABASE_URL
const supabaseKey = (import.meta as any).env.VITE_SUPABASE_ANON_KEY

// OpenAI Configuration
export const openaiConfig = {
  apiKey: (import.meta as any).env.VITE_OPENAI_API_KEY,
  model: (import.meta as any).env.VITE_OPENAI_MODEL || 'gpt-4o',
  maxTokens: parseInt((import.meta as any).env.VITE_OPENAI_MAX_TOKENS || '4096'),
}

// Chat Configuration
export const chatConfig = {
  enabled: (import.meta as any).env.VITE_CHAT_ENABLED === 'true',
  maxMessages: parseInt((import.meta as any).env.VITE_CHAT_MAX_MESSAGES || '50'),
}

// Debug logging
console.log('🔍 Environment variables loaded:')
console.log('VITE_SUPABASE_URL:', supabaseUrl)
console.log('VITE_SUPABASE_ANON_KEY:', supabaseKey ? `${supabaseKey.substring(0, 20)}...` : 'undefined')
console.log('VITE_APP_MODE:', (import.meta as any).env.VITE_APP_MODE)
console.log('🤖 OpenAI configured:', !!(openaiConfig.apiKey && openaiConfig.apiKey !== 'your_openai_api_key'))
console.log('💬 Chat enabled:', chatConfig.enabled)

// Check if Supabase is configured
export const isSupabaseConfigured = !!(supabaseUrl && supabaseKey && supabaseUrl !== 'your_supabase_project_url' && supabaseKey !== 'your_supabase_anon_key')

// Development mode flag
export const isDevelopmentMode = (import.meta as any).env.VITE_APP_MODE === 'development' || !isSupabaseConfigured

// Create Supabase client
export const supabase = isSupabaseConfigured 
  ? createClient(supabaseUrl, supabaseKey)
  : null

// If not configured, log helpful message
if (!isSupabaseConfigured) {
  console.log('📝 Supabase not configured - running in development mode with localStorage')
  console.log('💡 To use Supabase: Update your .env file with valid VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY')
} else {
  console.log('✅ Supabase configured successfully')
}

// Database types will be generated later
export type Database = {
  public: {
    Tables: {
      patients: {
        Row: {
          id: string
          name: string
          email: string
          phone: string
          age: number
          date_of_birth: string
          gender: 'Male' | 'Female' | 'Other'
          address: string
          emergency_contact: string | null
          emergency_phone: string | null
          medical_history: string | null
          allergies: string | null
          status: 'active' | 'inactive'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          email: string
          phone: string
          age?: number
          date_of_birth: string
          gender: 'Male' | 'Female' | 'Other'
          address: string
          emergency_contact?: string | null
          emergency_phone?: string | null
          medical_history?: string | null
          allergies?: string | null
          status?: 'active' | 'inactive'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          email?: string
          phone?: string
          age?: number
          date_of_birth?: string
          gender?: 'Male' | 'Female' | 'Other'
          address?: string
          emergency_contact?: string | null
          emergency_phone?: string | null
          medical_history?: string | null
          allergies?: string | null
          status?: 'active' | 'inactive'
          updated_at?: string
        }
      }
      doctors: {
        Row: {
          id: string
          name: string
          email: string
          phone: string
          specialization: string
          experience: number
          status: 'Available' | 'Busy' | 'Off Duty'
          rating: number
          image_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          email: string
          phone: string
          specialization: string
          experience: number
          status?: 'Available' | 'Busy' | 'Off Duty'
          rating?: number
          image_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          email?: string
          phone?: string
          specialization?: string
          experience?: number
          status?: 'Available' | 'Busy' | 'Off Duty'
          rating?: number
          image_url?: string | null
          updated_at?: string
        }
      }
      appointments: {
        Row: {
          id: string
          patient_id: string
          doctor_id: string
          appointment_date: string
          appointment_time: string
          status: 'scheduled' | 'completed' | 'cancelled' | 'no_show'
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          patient_id: string
          doctor_id: string
          appointment_date: string
          appointment_time: string
          status?: 'scheduled' | 'completed' | 'cancelled' | 'no_show'
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          patient_id?: string
          doctor_id?: string
          appointment_date?: string
          appointment_time?: string
          status?: 'scheduled' | 'completed' | 'cancelled' | 'no_show'
          notes?: string | null
          updated_at?: string
        }
      }
      chat_conversations: {
        Row: {
          id: string
          title: string
          conversation_type: 'general' | 'patient_inquiry' | 'appointment_booking' | 'doctor_lookup' | 'support'
          status: 'active' | 'archived' | 'closed'
          participant_name: string | null
          participant_email: string | null
          context_data: Record<string, any>
          created_at: string
          updated_at: string
          last_message_at: string
        }
        Insert: {
          id?: string
          title?: string
          conversation_type?: 'general' | 'patient_inquiry' | 'appointment_booking' | 'doctor_lookup' | 'support'
          status?: 'active' | 'archived' | 'closed'
          participant_name?: string | null
          participant_email?: string | null
          context_data?: Record<string, any>
          created_at?: string
          updated_at?: string
          last_message_at?: string
        }
        Update: {
          id?: string
          title?: string
          conversation_type?: 'general' | 'patient_inquiry' | 'appointment_booking' | 'doctor_lookup' | 'support'
          status?: 'active' | 'archived' | 'closed'
          participant_name?: string | null
          participant_email?: string | null
          context_data?: Record<string, any>
          updated_at?: string
          last_message_at?: string
        }
      }
      chat_messages: {
        Row: {
          id: string
          conversation_id: string
          message_type: 'text' | 'function_call' | 'function_response' | 'system' | 'error'
          content: string
          sender_type: 'user' | 'ai' | 'system'
          sender_name: string
          metadata: Record<string, any>
          ai_processing_data: Record<string, any>
          is_deleted: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          conversation_id: string
          message_type?: 'text' | 'function_call' | 'function_response' | 'system' | 'error'
          content: string
          sender_type: 'user' | 'ai' | 'system'
          sender_name?: string
          metadata?: Record<string, any>
          ai_processing_data?: Record<string, any>
          is_deleted?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          conversation_id?: string
          message_type?: 'text' | 'function_call' | 'function_response' | 'system' | 'error'
          content?: string
          sender_type?: 'user' | 'ai' | 'system'
          sender_name?: string
          metadata?: Record<string, any>
          ai_processing_data?: Record<string, any>
          is_deleted?: boolean
          updated_at?: string
        }
      }
    }
  }
}