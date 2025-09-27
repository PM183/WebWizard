import { Database } from './database'

export type Poll = Database['public']['Tables']['polls']['Row']
export type PollOption = Database['public']['Tables']['poll_options']['Row'] 
export type Vote = Database['public']['Tables']['votes']['Row']

export interface PollWithOptions extends Poll {
  poll_options: PollOption[]
  vote_count?: number
  user_vote?: string | null
}

export interface PollOptionWithVotes extends PollOption {
  vote_count: number
  percentage: number
}

export interface PollResults {
  poll: Poll
  options: PollOptionWithVotes[]
  total_votes: number
  user_vote?: string | null
}

export interface CreatePollForm {
  title: string
  description: string
  options: { option_text: string; color: string }[]
  expires_at: string | null
  is_anonymous: boolean
  allow_multiple_votes: boolean
}

export interface UpdatePollForm extends Partial<CreatePollForm> {
  status?: 'draft' | 'active' | 'closed'
}

export interface VoteForm {
  poll_id: string
  option_ids: string[]
}

export interface PollAnalytics {
  total_polls: number
  active_polls: number
  total_votes: number
  total_voters: number
  recent_activity: {
    poll_id: string
    poll_title: string
    votes_count: number
    created_at: string
  }[]
}