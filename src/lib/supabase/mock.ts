// Mock authentication for development mode
const mockUsers = [
  { id: '1', email: 'admin@example.com', password: 'admin123', role: 'admin', full_name: 'Admin User' },
  { id: '2', email: 'student@example.com', password: 'student123', role: 'student', full_name: 'Student User' },
];

let currentMockUser: any = null;

const mockAuth = {
  signInWithPassword: async ({ email, password }: { email: string; password: string }) => {
    const user = mockUsers.find(u => u.email === email && u.password === password);
    if (user) {
      const userData = { 
        ...user, 
        user_metadata: { 
          role: user.role, 
          full_name: user.full_name 
        } 
      };
      currentMockUser = userData;
      // Store in localStorage for persistence
      if (typeof window !== 'undefined') {
        localStorage.setItem('mockUser', JSON.stringify(userData));
      }
      return {
        data: { user: userData },
        error: null
      };
    }
    return {
      data: { user: null },
      error: { message: 'Invalid email or password' }
    };
  },

  signUp: async ({ email, password, options }: { 
    email: string; 
    password: string; 
    options?: { data?: { full_name?: string; role?: string } } 
  }) => {
    // Check if user already exists
    const existingUser = mockUsers.find(u => u.email === email);
    if (existingUser) {
      return {
        data: { user: null },
        error: { message: 'User already registered' }
      };
    }

    // Create new user
    const newUser = {
      id: String(mockUsers.length + 1),
      email,
      password,
      role: options?.data?.role || 'student',
      full_name: options?.data?.full_name || 'New User'
    };
    mockUsers.push(newUser);
    
    const userData = { 
      ...newUser, 
      user_metadata: { 
        role: newUser.role, 
        full_name: newUser.full_name 
      } 
    };
    
    return {
      data: { user: userData },
      error: null
    };
  },

  getUser: async () => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('mockUser');
      if (stored) {
        currentMockUser = JSON.parse(stored);
      }
    }
    return {
      data: { user: currentMockUser },
      error: null
    };
  },

  signOut: async () => {
    currentMockUser = null;
    if (typeof window !== 'undefined') {
      localStorage.removeItem('mockUser');
    }
    return { error: null };
  },

  getSession: async () => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('mockUser');
      if (stored) {
        return {
          data: { session: { user: JSON.parse(stored) } },
          error: null
        };
      }
    }
    return {
      data: { session: null },
      error: null
    };
  }
};

export const mockSupabase = {
  auth: mockAuth
};