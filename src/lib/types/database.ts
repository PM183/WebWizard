export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          username: string | null
          role: 'admin' | 'student'
          created_at: string
          is_active: boolean
        }
        Insert: {
          id: string
          username?: string | null
          role?: 'admin' | 'student'
          created_at?: string
          is_active?: boolean
        }
        Update: {
          id?: string
          username?: string | null
          role?: 'admin' | 'student'
          created_at?: string
          is_active?: boolean
        }
      }
      polls: {
        Row: {
          id: string
          title: string
          description: string | null
          creator_id: string
          status: 'draft' | 'active' | 'closed'
          created_at: string
          expires_at: string | null
          is_anonymous: boolean
          allow_multiple_votes: boolean
        }
        Insert: {
          id?: string
          title: string
          description?: string | null
          creator_id: string
          status?: 'draft' | 'active' | 'closed'
          created_at?: string
          expires_at?: string | null
          is_anonymous?: boolean
          allow_multiple_votes?: boolean
        }
        Update: {
          id?: string
          title?: string
          description?: string | null
          creator_id?: string
          status?: 'draft' | 'active' | 'closed'
          created_at?: string
          expires_at?: string | null
          is_anonymous?: boolean
          allow_multiple_votes?: boolean
        }
      }
      poll_options: {
        Row: {
          id: string
          poll_id: string
          option_text: string
          option_order: number
          color: string
        }
        Insert: {
          id?: string
          poll_id: string
          option_text: string
          option_order?: number
          color?: string
        }
        Update: {
          id?: string
          poll_id?: string
          option_text?: string
          option_order?: number
          color?: string
        }
      }
      votes: {
        Row: {
          id: string
          poll_id: string
          option_id: string
          voter_id: string
          ip_address: string | null
          user_agent: string | null
          voted_at: string
          is_valid: boolean
        }
        Insert: {
          id?: string
          poll_id: string
          option_id: string
          voter_id: string
          ip_address?: string | null
          user_agent?: string | null
          voted_at?: string
          is_valid?: boolean
        }
        Update: {
          id?: string
          poll_id?: string
          option_id?: string
          voter_id?: string
          ip_address?: string | null
          user_agent?: string | null
          voted_at?: string
          is_valid?: boolean
        }
      }
      vote_sessions: {
        Row: {
          id: string
          poll_id: string
          session_token: string
          voter_fingerprint: string | null
          created_at: string
          expires_at: string
        }
        Insert: {
          id?: string
          poll_id: string
          session_token: string
          voter_fingerprint?: string | null
          created_at?: string
          expires_at?: string
        }
        Update: {
          id?: string
          poll_id?: string
          session_token?: string
          voter_fingerprint?: string | null
          created_at?: string
          expires_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}