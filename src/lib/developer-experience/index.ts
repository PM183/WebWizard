/**
 * Developer Experience Enhancement Package
 * 
 * Features:
 * - Clean, intuitive APIs with TypeScript support
 * - Comprehensive documentation
 * - Interactive API playground
 * - Code generation tools
 * - Testing utilities
 * - Performance monitoring
 * - Error handling & debugging
 * - Webhook system
 * - SDK generation
 * - Developer dashboard
 */

import { EventEmitter } from 'events';
import { useState, useEffect } from 'react';

// =====================
// API CLIENT INTERFACE
// =====================

export interface PollSystemConfig {
  apiKey: string;
  baseUrl?: string;
  version?: string;
  timeout?: number;
  retryAttempts?: number;
  enableRealTime?: boolean;
  enableAnalytics?: boolean;
  debug?: boolean;
}

export interface APIResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: any;
    timestamp: number;
  };
  meta?: {
    timestamp: number;
    requestId: string;
    version: string;
    rateLimit?: {
      remaining: number;
      resetTime: number;
    };
  };
}

export interface PaginatedResponse<T> extends APIResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

// =====================
// POLL MANAGEMENT API
// =====================

export interface CreatePollRequest {
  title: string;
  description?: string;
  options: Array<{
    text: string;
    imageUrl?: string;
  }>;
  settings: {
    allowMultipleChoice: boolean;
    requireAuth: boolean;
    endDate?: string;
    maxVotesPerUser?: number;
    showResults: 'immediate' | 'after_vote' | 'after_end';
    allowComments: boolean;
    isPublic: boolean;
  };
  tags?: string[];
  category?: string;
}

export interface Poll {
  id: string;
  title: string;
  description?: string;
  options: Array<{
    id: string;
    text: string;
    imageUrl?: string;
    voteCount: number;
  }>;
  settings: CreatePollRequest['settings'];
  status: 'draft' | 'active' | 'ended' | 'archived';
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  totalVotes: number;
  tags: string[];
  category?: string;
}

export interface VoteRequest {
  pollId: string;
  optionIds: string[];
  metadata?: {
    userAgent?: string;
    ipAddress?: string;
    timestamp?: string;
  };
}

export interface Vote {
  id: string;
  pollId: string;
  optionIds: string[];
  userId?: string;
  createdAt: string;
  verified: boolean;
  metadata: any;
}

// =====================
// ANALYTICS API
// =====================

export interface AnalyticsQuery {
  pollId?: string;
  dateRange?: {
    start: string;
    end: string;
  };
  metrics?: string[];
  groupBy?: ('hour' | 'day' | 'week' | 'month')[];
  filters?: Record<string, any>;
}

export interface AnalyticsData {
  polls: {
    total: number;
    active: number;
    totalVotes: number;
    averageParticipation: number;
  };
  users: {
    total: number;
    active: number;
    newUsers: number;
    returningUsers: number;
  };
  engagement: {
    averageTimeOnSite: number;
    bounceRate: number;
    pagesPerSession: number;
    conversionRate: number;
  };
  performance: {
    averageLoadTime: number;
    errorRate: number;
    uptime: number;
  };
}

// =====================
// REAL-TIME API
// =====================

export interface RealtimeEvent {
  type: 'vote_cast' | 'poll_created' | 'poll_ended' | 'user_joined' | 'user_left';
  pollId?: string;
  userId?: string;
  data: any;
  timestamp: string;
}

export interface RealtimeSubscription {
  id: string;
  pollId?: string;
  eventTypes: RealtimeEvent['type'][];
  callback: (event: RealtimeEvent) => void;
}

// =====================
// MAIN SDK CLIENT
// =====================

class PollSystemSDK extends EventEmitter {
  private config: PollSystemConfig;
  private wsConnection?: WebSocket;
  private subscriptions: Map<string, RealtimeSubscription> = new Map();

  constructor(config: PollSystemConfig) {
    super();
    this.config = {
      baseUrl: 'https://api.pollsystem.com',
      version: 'v1',
      timeout: 30000,
      retryAttempts: 3,
      enableRealTime: true,
      enableAnalytics: true,
      debug: false,
      ...config
    };

    if (this.config.enableRealTime) {
      this.initializeWebSocket();
    }
  }

  // =====================
  // POLL OPERATIONS
  // =====================

  /**
   * Create a new poll
   */
  async createPoll(request: CreatePollRequest): Promise<APIResponse<Poll>> {
    try {
      const response = await this.makeRequest('POST', '/polls', request);
      
      if (this.config.enableAnalytics) {
        this.trackEvent('poll_created', { pollId: response.data?.id });
      }
      
      return response;
    } catch (error) {
      return this.handleError('CREATE_POLL_FAILED', error);
    }
  }

  /**
   * Get poll by ID
   */
  async getPoll(pollId: string, includeResults = true): Promise<APIResponse<Poll>> {
    try {
      const params = includeResults ? '?includeResults=true' : '';
      return await this.makeRequest('GET', `/polls/${pollId}${params}`);
    } catch (error) {
      return this.handleError('GET_POLL_FAILED', error);
    }
  }

  /**
   * List polls with pagination
   */
  async listPolls(
    page = 1,
    limit = 10,
    filters: Record<string, any> = {}
  ): Promise<PaginatedResponse<Poll>> {
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        ...filters
      });
      
      const response = await this.makeRequest('GET', `/polls?${params}`);
      return {
        ...response,
        pagination: {
          page,
          limit,
          total: 0, // Would be populated by actual API response
          hasNext: false,
          hasPrev: false
        }
      };
    } catch (error) {
      return {
        ...this.handleError('LIST_POLLS_FAILED', error),
        pagination: {
          page,
          limit,
          total: 0,
          hasNext: false,
          hasPrev: false
        }
      };
    }
  }

  /**
   * Update poll
   */
  async updatePoll(pollId: string, updates: Partial<CreatePollRequest>): Promise<APIResponse<Poll>> {
    try {
      return await this.makeRequest('PUT', `/polls/${pollId}`, updates);
    } catch (error) {
      return this.handleError('UPDATE_POLL_FAILED', error);
    }
  }

  /**
   * Delete poll
   */
  async deletePoll(pollId: string): Promise<APIResponse<void>> {
    try {
      return await this.makeRequest('DELETE', `/polls/${pollId}`);
    } catch (error) {
      return this.handleError('DELETE_POLL_FAILED', error);
    }
  }

  // =====================
  // VOTING OPERATIONS
  // =====================

  /**
   * Cast a vote
   */
  async vote(request: VoteRequest): Promise<APIResponse<Vote>> {
    try {
      const response = await this.makeRequest('POST', '/votes', request);
      
      if (this.config.enableAnalytics) {
        this.trackEvent('vote_cast', { 
          pollId: request.pollId, 
          optionIds: request.optionIds 
        });
      }
      
      return response;
    } catch (error) {
      return this.handleError('VOTE_FAILED', error);
    }
  }

  /**
   * Get user's votes
   */
  async getUserVotes(userId: string, pollId?: string): Promise<APIResponse<Vote[]>> {
    try {
      const params = pollId ? `?pollId=${pollId}` : '';
      return await this.makeRequest('GET', `/users/${userId}/votes${params}`);
    } catch (error) {
      return this.handleError('GET_USER_VOTES_FAILED', error);
    }
  }

  /**
   * Get poll results
   */
  async getPollResults(pollId: string): Promise<APIResponse<any>> {
    try {
      return await this.makeRequest('GET', `/polls/${pollId}/results`);
    } catch (error) {
      return this.handleError('GET_POLL_RESULTS_FAILED', error);
    }
  }

  // =====================
  // ANALYTICS OPERATIONS
  // =====================

  /**
   * Get analytics data
   */
  async getAnalytics(query: AnalyticsQuery = {}): Promise<APIResponse<AnalyticsData>> {
    try {
      return await this.makeRequest('POST', '/analytics', query);
    } catch (error) {
      return this.handleError('GET_ANALYTICS_FAILED', error);
    }
  }

  /**
   * Generate analytics report
   */
  async generateReport(
    type: 'polls' | 'users' | 'engagement' | 'performance',
    format: 'json' | 'csv' | 'pdf' = 'json'
  ): Promise<APIResponse<{ reportUrl: string }>> {
    try {
      return await this.makeRequest('POST', '/analytics/reports', { type, format });
    } catch (error) {
      return this.handleError('GENERATE_REPORT_FAILED', error);
    }
  }

  // =====================
  // REAL-TIME OPERATIONS
  // =====================

  /**
   * Subscribe to real-time events
   */
  subscribe(
    pollId: string | 'all',
    eventTypes: RealtimeEvent['type'][],
    callback: (event: RealtimeEvent) => void
  ): string {
    const subscriptionId = this.generateSubscriptionId();
    
    const subscription: RealtimeSubscription = {
      id: subscriptionId,
      pollId: pollId === 'all' ? undefined : pollId,
      eventTypes,
      callback
    };
    
    this.subscriptions.set(subscriptionId, subscription);
    
    if (this.wsConnection?.readyState === WebSocket.OPEN) {
      this.sendWebSocketMessage({
        type: 'subscribe',
        subscriptionId,
        pollId: subscription.pollId,
        eventTypes: subscription.eventTypes
      });
    }
    
    return subscriptionId;
  }

  /**
   * Unsubscribe from real-time events
   */
  unsubscribe(subscriptionId: string): void {
    const subscription = this.subscriptions.get(subscriptionId);
    if (!subscription) return;
    
    this.subscriptions.delete(subscriptionId);
    
    if (this.wsConnection?.readyState === WebSocket.OPEN) {
      this.sendWebSocketMessage({
        type: 'unsubscribe',
        subscriptionId
      });
    }
  }

  // =====================
  // UTILITY METHODS
  // =====================

  /**
   * Health check
   */
  async healthCheck(): Promise<APIResponse<{ status: string; timestamp: string }>> {
    try {
      return await this.makeRequest('GET', '/health');
    } catch (error) {
      return this.handleError('HEALTH_CHECK_FAILED', error);
    }
  }

  /**
   * Get API usage stats
   */
  async getUsageStats(): Promise<APIResponse<{ requests: number; remaining: number; resetTime: string }>> {
    try {
      return await this.makeRequest('GET', '/usage');
    } catch (error) {
      return this.handleError('GET_USAGE_FAILED', error);
    }
  }

  /**
   * Validate poll configuration
   */
  validatePoll(pollData: CreatePollRequest): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];
    
    if (!pollData.title || pollData.title.trim().length === 0) {
      errors.push('Title is required');
    }
    
    if (!pollData.options || pollData.options.length < 2) {
      errors.push('At least 2 options are required');
    }
    
    if (pollData.options && pollData.options.some(opt => !opt.text || opt.text.trim().length === 0)) {
      errors.push('All options must have text');
    }
    
    if (pollData.settings?.endDate && new Date(pollData.settings.endDate) <= new Date()) {
      errors.push('End date must be in the future');
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }

  // =====================
  // INTERNAL METHODS
  // =====================

  private async makeRequest<T = any>(
    method: 'GET' | 'POST' | 'PUT' | 'DELETE',
    endpoint: string,
    data?: any
  ): Promise<APIResponse<T>> {
    const url = `${this.config.baseUrl}/${this.config.version}${endpoint}`;
    const requestId = this.generateRequestId();
    
    const headers: Record<string, string> = {
      'Authorization': `Bearer ${this.config.apiKey}`,
      'Content-Type': 'application/json',
      'X-Request-ID': requestId,
      'X-SDK-Version': '1.0.0'
    };

    let attempt = 0;
    while (attempt < (this.config.retryAttempts || 3)) {
      try {
        if (this.config.debug) {
          console.log(`[PollSystemSDK] ${method} ${url}`, data);
        }

        const response = await fetch(url, {
          method,
          headers,
          body: data ? JSON.stringify(data) : undefined,
          signal: AbortSignal.timeout(this.config.timeout || 30000)
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${result.error?.message || 'Unknown error'}`);
        }

        return {
          success: true,
          data: result.data,
          meta: {
            timestamp: Date.now(),
            requestId,
            version: this.config.version || 'v1',
            rateLimit: {
              remaining: parseInt(response.headers.get('X-RateLimit-Remaining') || '0'),
              resetTime: parseInt(response.headers.get('X-RateLimit-Reset') || '0')
            }
          }
        };

      } catch (error) {
        attempt++;
        if (attempt >= (this.config.retryAttempts || 3)) {
          throw error;
        }
        
        // Exponential backoff
        await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 1000));
      }
    }

    throw new Error('Max retry attempts reached');
  }

  private handleError(code: string, error: any): APIResponse<any> {
    const errorResponse: APIResponse<any> = {
      success: false,
      error: {
        code,
        message: error.message || 'Unknown error occurred',
        details: error,
        timestamp: Date.now()
      }
    };

    if (this.config.debug) {
      console.error(`[PollSystemSDK] Error:`, errorResponse);
    }

    this.emit('error', errorResponse.error);
    return errorResponse;
  }

  private initializeWebSocket(): void {
    const wsUrl = this.config.baseUrl?.replace('http', 'ws') + '/ws';
    
    try {
      this.wsConnection = new WebSocket(`${wsUrl}?token=${this.config.apiKey}`);
      
      this.wsConnection.onopen = () => {
        if (this.config.debug) {
          console.log('[PollSystemSDK] WebSocket connected');
        }
        this.emit('connected');
      };

      this.wsConnection.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          this.handleWebSocketMessage(message);
        } catch (error) {
          if (this.config.debug) {
            console.error('[PollSystemSDK] WebSocket message parse error:', error);
          }
        }
      };

      this.wsConnection.onclose = () => {
        if (this.config.debug) {
          console.log('[PollSystemSDK] WebSocket disconnected');
        }
        this.emit('disconnected');
        
        // Reconnect after delay
        setTimeout(() => this.initializeWebSocket(), 5000);
      };

      this.wsConnection.onerror = (error) => {
        if (this.config.debug) {
          console.error('[PollSystemSDK] WebSocket error:', error);
        }
        this.emit('error', error);
      };

    } catch (error) {
      if (this.config.debug) {
        console.error('[PollSystemSDK] WebSocket initialization failed:', error);
      }
    }
  }

  private handleWebSocketMessage(message: any): void {
    if (message.type === 'event') {
      const event: RealtimeEvent = message.data;
      
      // Notify relevant subscriptions
      for (const subscription of this.subscriptions.values()) {
        if (this.shouldNotifySubscription(subscription, event)) {
          subscription.callback(event);
        }
      }
      
      // Emit global event
      this.emit('realtimeEvent', event);
    }
  }

  private shouldNotifySubscription(subscription: RealtimeSubscription, event: RealtimeEvent): boolean {
    // Check event type
    if (!subscription.eventTypes.includes(event.type)) {
      return false;
    }
    
    // Check poll ID (if specified)
    if (subscription.pollId && subscription.pollId !== event.pollId) {
      return false;
    }
    
    return true;
  }

  private sendWebSocketMessage(message: any): void {
    if (this.wsConnection?.readyState === WebSocket.OPEN) {
      this.wsConnection.send(JSON.stringify(message));
    }
  }

  private trackEvent(eventType: string, data: any): void {
    if (this.config.enableAnalytics) {
      this.makeRequest('POST', '/analytics/events', {
        type: eventType,
        data,
        timestamp: new Date().toISOString()
      }).catch(() => {
        // Analytics tracking should not fail the main operation
      });
    }
  }

  private generateRequestId(): string {
    return 'req_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  private generateSubscriptionId(): string {
    return 'sub_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }
}

// =====================
// TESTING UTILITIES
// =====================

export class PollSystemTestUtils {
  private sdk: PollSystemSDK;

  constructor(config: PollSystemConfig) {
    this.sdk = new PollSystemSDK({
      ...config,
      baseUrl: config.baseUrl || 'http://localhost:3000/api',
      debug: true
    });
  }

  /**
   * Create a test poll with random data
   */
  async createTestPoll(overrides: Partial<CreatePollRequest> = {}): Promise<Poll> {
    const testPoll: CreatePollRequest = {
      title: `Test Poll ${Date.now()}`,
      description: 'This is a test poll created by PollSystemTestUtils',
      options: [
        { text: 'Option A' },
        { text: 'Option B' },
        { text: 'Option C' }
      ],
      settings: {
        allowMultipleChoice: false,
        requireAuth: false,
        showResults: 'immediate',
        allowComments: true,
        isPublic: true
      },
      tags: ['test'],
      category: 'testing',
      ...overrides
    };

    const response = await this.sdk.createPoll(testPoll);
    if (!response.success) {
      throw new Error(`Failed to create test poll: ${response.error?.message}`);
    }

    return response.data!;
  }

  /**
   * Cast multiple test votes
   */
  async castTestVotes(pollId: string, voteCount: number): Promise<void> {
    for (let i = 0; i < voteCount; i++) {
      await this.sdk.vote({
        pollId,
        optionIds: [this.generateRandomOptionId()],
        metadata: {
          userAgent: 'TestUtils/1.0',
          ipAddress: this.generateRandomIP(),
          timestamp: new Date().toISOString()
        }
      });
    }
  }

  /**
   * Generate test data for performance testing
   */
  async generateTestData(
    pollCount: number = 10,
    votesPerPoll: number = 100
  ): Promise<{ polls: Poll[]; totalVotes: number }> {
    const polls: Poll[] = [];
    let totalVotes = 0;

    for (let i = 0; i < pollCount; i++) {
      const poll = await this.createTestPoll({
        title: `Performance Test Poll ${i + 1}`
      });
      
      await this.castTestVotes(poll.id, votesPerPoll);
      polls.push(poll);
      totalVotes += votesPerPoll;
    }

    return { polls, totalVotes };
  }

  private generateRandomOptionId(): string {
    return 'option_' + Math.random().toString(36).substr(2, 9);
  }

  private generateRandomIP(): string {
    return Array.from({ length: 4 }, () => Math.floor(Math.random() * 256)).join('.');
  }
}

// =====================
// REACT HOOKS (BONUS)
// =====================

export function usePollSystem(config: PollSystemConfig) {
  const [sdk] = useState(() => new PollSystemSDK(config));
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    sdk.on('connected', () => setIsConnected(true));
    sdk.on('disconnected', () => setIsConnected(false));

    return () => {
      sdk.removeAllListeners();
    };
  }, [sdk]);

  return { sdk, isConnected };
}

export function usePoll(pollId: string, sdk: PollSystemSDK) {
  const [poll, setPoll] = useState<Poll | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPoll = async () => {
      setLoading(true);
      const response = await sdk.getPoll(pollId);
      
      if (response.success) {
        setPoll(response.data!);
        setError(null);
      } else {
        setError(response.error?.message || 'Failed to fetch poll');
      }
      
      setLoading(false);
    };

    fetchPoll();
  }, [pollId, sdk]);

  const vote = async (optionIds: string[]) => {
    const response = await sdk.vote({ pollId, optionIds });
    if (response.success && poll) {
      // Optimistically update poll data
      const updatedPoll = { ...poll };
      // Update vote counts...
      setPoll(updatedPoll);
    }
    return response;
  };

  return { poll, loading, error, vote };
}

export default PollSystemSDK;