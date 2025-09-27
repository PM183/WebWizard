// Mock polls data store for development
export interface Poll {
  id: string;
  title: string;
  description: string;
  options: PollOption[];
  created_by: string;
  created_at: string;
  ends_at: string;
  is_active: boolean;
  allow_multiple?: boolean;
  show_results_to_users?: boolean;
  total_votes: number;
}

export interface PollOption {
  id: string;
  poll_id: string;
  text: string;
  votes: number;
}

export interface Vote {
  id: string;
  poll_id: string;
  option_ids: string[]; // New multi-choice format
  option_id?: string; // Legacy single-choice format for backward compatibility
  user_id: string;
  created_at: string;
}

// Mock data storage
let mockPolls: Poll[] = [
  {
    id: '1',
    title: 'Favorite Programming Language',
    description: 'Vote for your favorite programming language for web development',
    options: [
      { id: '1', poll_id: '1', text: 'JavaScript', votes: 15 },
      { id: '2', poll_id: '1', text: 'TypeScript', votes: 22 },
      { id: '3', poll_id: '1', text: 'Python', votes: 8 },
      { id: '4', poll_id: '1', text: 'Go', votes: 5 }
    ],
    created_by: '1',
    created_at: '2025-09-27T10:00:00Z',
    ends_at: '2025-09-30T23:59:59Z',
    is_active: true,
    allow_multiple: false,
    show_results_to_users: true,
    total_votes: 50
  },
  {
    id: '2',
    title: 'Best Framework for React',
    description: 'Which React framework do you prefer?',
    options: [
      { id: '5', poll_id: '2', text: 'Next.js', votes: 18 },
      { id: '6', poll_id: '2', text: 'Remix', votes: 7 },
      { id: '7', poll_id: '2', text: 'Gatsby', votes: 3 },
      { id: '8', poll_id: '2', text: 'Vite + React', votes: 12 }
    ],
    created_by: '1',
    created_at: '2025-09-26T14:30:00Z',
    ends_at: '2025-10-01T23:59:59Z',
    is_active: true,
    allow_multiple: true,
    show_results_to_users: false,
    total_votes: 40
  }
];

let mockVotes: Vote[] = [];

// Storage in localStorage for persistence
const POLLS_KEY = 'mockPolls';
const VOTES_KEY = 'mockVotes';

// Load data from localStorage
const loadFromStorage = () => {
  if (typeof window !== 'undefined') {
    const storedPolls = localStorage.getItem(POLLS_KEY);
    const storedVotes = localStorage.getItem(VOTES_KEY);
    
    if (storedPolls) {
      mockPolls = JSON.parse(storedPolls);
    }
    if (storedVotes) {
      mockVotes = JSON.parse(storedVotes);
    }
  }
};

// Save data to localStorage
const saveToStorage = () => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(POLLS_KEY, JSON.stringify(mockPolls));
    localStorage.setItem(VOTES_KEY, JSON.stringify(mockVotes));
  }
};

// Mock API functions
export const mockPollsAPI = {
  // Get all polls
  getPolls: async (): Promise<Poll[]> => {
    loadFromStorage();
    return mockPolls;
  },

  // Get active polls
  getActivePolls: async (): Promise<Poll[]> => {
    loadFromStorage();
    return mockPolls.filter(poll => poll.is_active);
  },

  // Get poll by ID
  getPollById: async (id: string): Promise<Poll | null> => {
    loadFromStorage();
    return mockPolls.find(poll => poll.id === id) || null;
  },

  // Create new poll
  createPoll: async (pollData: {
    title: string;
    description: string;
    options: string[];
    ends_at: string;
    created_by: string;
    allow_multiple?: boolean;
    show_results_to_users?: boolean;
  }): Promise<Poll> => {
    loadFromStorage();
    
    const newPoll: Poll = {
      id: String(Date.now()),
      title: pollData.title,
      description: pollData.description,
      options: pollData.options.map((text, index) => ({
        id: String(Date.now() + index),
        poll_id: String(Date.now()),
        text,
        votes: 0
      })),
      created_by: pollData.created_by,
      created_at: new Date().toISOString(),
      ends_at: pollData.ends_at,
      is_active: true,
      allow_multiple: pollData.allow_multiple || false,
      show_results_to_users: pollData.show_results_to_users ?? true,
      total_votes: 0
    };

    mockPolls.unshift(newPoll);
    saveToStorage();
    return newPoll;
  },

  // Update poll (admin only)
  updatePoll: async (pollId: string, updateData: {
    title?: string;
    description?: string;
    options?: string[];
    ends_at?: string;
    is_active?: boolean;
    allow_multiple?: boolean;
    show_results_to_users?: boolean;
  }): Promise<boolean> => {
    loadFromStorage();
    const poll = mockPolls.find(p => p.id === pollId);
    if (!poll) {
      return false;
    }

    // Update basic fields
    if (updateData.title !== undefined) poll.title = updateData.title;
    if (updateData.description !== undefined) poll.description = updateData.description;
    if (updateData.ends_at !== undefined) poll.ends_at = updateData.ends_at;
    if (updateData.is_active !== undefined) poll.is_active = updateData.is_active;
    if (updateData.allow_multiple !== undefined) poll.allow_multiple = updateData.allow_multiple;
    if (updateData.show_results_to_users !== undefined) poll.show_results_to_users = updateData.show_results_to_users;

    // Update options if provided
    if (updateData.options) {
      // Keep existing vote counts for matching options
      const existingOptions = poll.options.reduce((acc, opt) => {
        acc[opt.text] = opt.votes;
        return acc;
      }, {} as Record<string, number>);

      poll.options = updateData.options.map((text, index) => ({
        id: poll.options[index]?.id || String(Date.now() + index),
        poll_id: pollId,
        text,
        votes: existingOptions[text] || 0
      }));

      // Recalculate total votes
      poll.total_votes = poll.options.reduce((sum, opt) => sum + opt.votes, 0);
    }

    saveToStorage();
    return true;
  },

  // Vote on poll - updated to support multi-choice
  vote: async (pollId: string, optionIds: string | string[], userId: string): Promise<boolean> => {
    loadFromStorage();
    
    const poll = mockPolls.find(p => p.id === pollId);
    if (!poll) return false;
    
    // Convert single option to array for consistency
    const selectedOptions = Array.isArray(optionIds) ? optionIds : [optionIds];
    
    // Check if user already voted
    const existingVoteIndex = mockVotes.findIndex(vote => 
      vote.poll_id === pollId && vote.user_id === userId
    );
    
    // If user already voted, remove old votes from counts
    if (existingVoteIndex !== -1) {
      const existingVote = mockVotes[existingVoteIndex];
      
      // Handle both new multi-choice and legacy single-choice formats
      const existingOptionIds = existingVote.option_ids || (existingVote.option_id ? [existingVote.option_id] : []);
      
      existingOptionIds.forEach(optionId => {
        const option = poll.options.find(o => o.id === optionId);
        if (option && option.votes > 0) {
          option.votes--;
          poll.total_votes--;
        }
      });
      // Remove the existing vote
      mockVotes.splice(existingVoteIndex, 1);
    }

    // Add new vote
    const newVote: Vote = {
      id: String(Date.now()),
      poll_id: pollId,
      option_ids: selectedOptions,
      user_id: userId,
      created_at: new Date().toISOString()
    };

    mockVotes.push(newVote);

    // Update vote counts
    selectedOptions.forEach(optionId => {
      const option = poll.options.find(o => o.id === optionId);
      if (option) {
        option.votes++;
        poll.total_votes++;
      }
    });

    saveToStorage();
    return true;
  },

  // Check if user voted on poll
  hasUserVoted: async (pollId: string, userId: string): Promise<boolean> => {
    loadFromStorage();
    return mockVotes.some(vote => 
      vote.poll_id === pollId && vote.user_id === userId
    );
  },

  // Get user's vote for a poll
  getUserVote: async (pollId: string, userId: string): Promise<Vote | null> => {
    loadFromStorage();
    return mockVotes.find(vote => 
      vote.poll_id === pollId && vote.user_id === userId
    ) || null;
  },

  // Delete poll (admin only)
  deletePoll: async (pollId: string): Promise<boolean> => {
    loadFromStorage();
    const index = mockPolls.findIndex(poll => poll.id === pollId);
    if (index > -1) {
      mockPolls.splice(index, 1);
      // Remove associated votes
      mockVotes = mockVotes.filter(vote => vote.poll_id !== pollId);
      saveToStorage();
      return true;
    }
    return false;
  },

  // Toggle poll active status
  togglePollStatus: async (pollId: string): Promise<boolean> => {
    loadFromStorage();
    const poll = mockPolls.find(p => p.id === pollId);
    if (poll) {
      poll.is_active = !poll.is_active;
      saveToStorage();
      return true;
    }
    return false;
  }
};