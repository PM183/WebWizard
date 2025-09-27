# Poll System Enterprise SDK

## Overview

The Poll System Enterprise SDK provides a comprehensive, type-safe interface for building polling applications with advanced features including fraud detection, real-time updates, scalability optimizations, enterprise security, and deep analytics.

## Features

- **🔐 Advanced Vote Validation**: Multi-layer fraud detection with device fingerprinting
- **⚡ Real-time Performance**: Sub-100ms result updates with WebSocket optimization
- **📈 Scalability**: Handle 10K+ concurrent voters with auto-scaling
- **🛡️ Security**: Enterprise-grade vote integrity with cryptographic verification
- **📊 Analytics**: Deep insights for poll creators with predictive modeling
- **🚀 Developer Experience**: Clean APIs, comprehensive docs, and testing utilities

## Installation

```bash
npm install @pollsystem/enterprise-sdk
# or
yarn add @pollsystem/enterprise-sdk
```

## Quick Start

```typescript
import PollSystemSDK from '@pollsystem/enterprise-sdk';

const sdk = new PollSystemSDK({
  apiKey: 'your-api-key',
  enableRealTime: true,
  enableAnalytics: true
});

// Create a poll
const poll = await sdk.createPoll({
  title: 'What\'s your favorite programming language?',
  options: [
    { text: 'TypeScript' },
    { text: 'JavaScript' },
    { text: 'Python' },
    { text: 'Rust' }
  ],
  settings: {
    allowMultipleChoice: false,
    requireAuth: true,
    showResults: 'after_vote',
    allowComments: true,
    isPublic: true
  }
});

// Cast a vote
const vote = await sdk.vote({
  pollId: poll.data.id,
  optionIds: ['option-1'],
  metadata: {
    userAgent: navigator.userAgent,
    timestamp: new Date().toISOString()
  }
});

// Subscribe to real-time updates
const subscription = sdk.subscribe(poll.data.id, ['vote_cast'], (event) => {
  console.log('New vote:', event);
});
```

## Configuration

### Basic Configuration

```typescript
const config = {
  apiKey: 'your-api-key',
  baseUrl: 'https://api.pollsystem.com', // Optional
  version: 'v1', // Optional
  timeout: 30000, // Optional
  retryAttempts: 3, // Optional
  enableRealTime: true, // Optional
  enableAnalytics: true, // Optional
  debug: false // Optional
};

const sdk = new PollSystemSDK(config);
```

### Enterprise Features Configuration

```typescript
import { 
  FraudDetectionEngine, 
  RealtimeManager, 
  ScalableDataStore, 
  EnterpriseSecurityManager, 
  AdvancedAnalyticsEngine 
} from '@pollsystem/enterprise-sdk';

// Fraud Detection
const fraudDetection = new FraudDetectionEngine({
  deviceFingerprintingEnabled: true,
  behavioralAnalysisEnabled: true,
  ipTrackingEnabled: true,
  rateLimitingEnabled: true,
  suspiciousActivityThreshold: 0.7,
  blockSuspiciousVotes: true
});

// Real-time Performance
const realtime = new RealtimeManager({
  maxConnections: 10000,
  heartbeatInterval: 30000,
  reconnectDelay: 5000,
  optimisticUpdates: true,
  compressionEnabled: true
});

// Scalability
const dataStore = new ScalableDataStore({
  sharding: {
    enabled: true,
    strategy: 'consistent-hashing',
    virtualNodes: 150
  },
  caching: {
    enabled: true,
    ttl: 300000,
    maxSize: 10000
  },
  connectionPooling: {
    enabled: true,
    maxConnections: 100,
    idleTimeout: 30000
  }
});

// Enterprise Security
const security = new EnterpriseSecurityManager({
  encryptionEnabled: true,
  auditTrailEnabled: true,
  integrityVerificationEnabled: true,
  secureSessionsEnabled: true,
  threatIntelligenceEnabled: true
});

// Advanced Analytics
const analytics = new AdvancedAnalyticsEngine({
  realTimeUpdates: true,
  dataRetentionDays: 365,
  enablePredictiveAnalytics: true,
  geoAnalytics: true,
  abTestingEnabled: true
});
```

## API Reference

### Polls

#### Create Poll

```typescript
interface CreatePollRequest {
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

const response = await sdk.createPoll(pollData);
```

#### Get Poll

```typescript
const response = await sdk.getPoll(pollId, includeResults);
```

#### List Polls

```typescript
const response = await sdk.listPolls(page, limit, filters);
```

#### Update Poll

```typescript
const response = await sdk.updatePoll(pollId, updates);
```

#### Delete Poll

```typescript
const response = await sdk.deletePoll(pollId);
```

### Voting

#### Cast Vote

```typescript
interface VoteRequest {
  pollId: string;
  optionIds: string[];
  metadata?: {
    userAgent?: string;
    ipAddress?: string;
    timestamp?: string;
  };
}

const response = await sdk.vote(voteData);
```

#### Get User Votes

```typescript
const response = await sdk.getUserVotes(userId, pollId);
```

#### Get Poll Results

```typescript
const response = await sdk.getPollResults(pollId);
```

### Real-time Updates

#### Subscribe to Events

```typescript
const subscriptionId = sdk.subscribe(
  pollId, // or 'all' for global events
  ['vote_cast', 'poll_created', 'poll_ended'],
  (event) => {
    console.log('Event received:', event);
  }
);
```

#### Unsubscribe

```typescript
sdk.unsubscribe(subscriptionId);
```

### Analytics

#### Get Analytics Data

```typescript
const response = await sdk.getAnalytics({
  pollId: 'poll-123',
  dateRange: {
    start: '2024-01-01',
    end: '2024-01-31'
  },
  metrics: ['votes', 'engagement', 'demographics'],
  groupBy: ['day', 'hour']
});
```

#### Generate Report

```typescript
const response = await sdk.generateReport('polls', 'pdf');
```

### Fraud Detection

```typescript
// Analyze vote attempt
const analysis = await fraudDetection.analyzeVoteAttempt({
  pollId: 'poll-123',
  userId: 'user-456',
  ipAddress: '192.168.1.1',
  userAgent: 'Mozilla/5.0...',
  deviceFingerprint: fingerprint,
  timestamp: Date.now()
});

if (analysis.riskScore > 0.7) {
  // Block or flag suspicious vote
}
```

## Error Handling

All SDK methods return a standardized response format:

```typescript
interface APIResponse<T = any> {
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
```

Example error handling:

```typescript
const response = await sdk.createPoll(pollData);

if (!response.success) {
  console.error('Error creating poll:', response.error?.message);
  
  switch (response.error?.code) {
    case 'VALIDATION_ERROR':
      // Handle validation errors
      break;
    case 'RATE_LIMIT_EXCEEDED':
      // Handle rate limiting
      break;
    case 'UNAUTHORIZED':
      // Handle authentication errors
      break;
    default:
      // Handle other errors
  }
}
```

## React Hooks

The SDK provides React hooks for easy integration:

```typescript
import { usePollSystem, usePoll } from '@pollsystem/enterprise-sdk';

function App() {
  const { sdk, isConnected } = usePollSystem({
    apiKey: 'your-api-key',
    enableRealTime: true
  });

  return (
    <div>
      <p>Status: {isConnected ? 'Connected' : 'Disconnected'}</p>
      <PollComponent pollId="poll-123" sdk={sdk} />
    </div>
  );
}

function PollComponent({ pollId, sdk }) {
  const { poll, loading, error, vote } = usePoll(pollId, sdk);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      <h2>{poll.title}</h2>
      {poll.options.map(option => (
        <button
          key={option.id}
          onClick={() => vote([option.id])}
        >
          {option.text} ({option.voteCount} votes)
        </button>
      ))}
    </div>
  );
}
```

## Testing

### Unit Testing

```typescript
import { PollSystemTestUtils } from '@pollsystem/enterprise-sdk';

describe('Poll System', () => {
  const testUtils = new PollSystemTestUtils({
    apiKey: 'test-api-key',
    baseUrl: 'http://localhost:3000/api'
  });

  it('should create and vote on a poll', async () => {
    // Create test poll
    const poll = await testUtils.createTestPoll({
      title: 'Test Poll',
      options: [{ text: 'Yes' }, { text: 'No' }]
    });

    // Cast test votes
    await testUtils.castTestVotes(poll.id, 10);

    // Verify results
    const results = await testUtils.sdk.getPollResults(poll.id);
    expect(results.success).toBe(true);
    expect(results.data.totalVotes).toBe(10);
  });
});
```

### Performance Testing

```typescript
// Generate test data for load testing
const { polls, totalVotes } = await testUtils.generateTestData(100, 1000);
console.log(`Created ${polls.length} polls with ${totalVotes} total votes`);
```

### Validation

```typescript
// Validate poll configuration before creation
const validation = sdk.validatePoll(pollData);

if (!validation.isValid) {
  console.error('Validation errors:', validation.errors);
  return;
}

const response = await sdk.createPoll(pollData);
```

## Best Practices

### 1. Error Handling

Always check the `success` field in API responses and handle errors appropriately:

```typescript
const response = await sdk.createPoll(pollData);
if (!response.success) {
  // Handle error
  return;
}
// Use response.data
```

### 2. Rate Limiting

Monitor rate limit headers and implement backoff strategies:

```typescript
if (response.meta?.rateLimit?.remaining < 10) {
  // Slow down requests
  await new Promise(resolve => setTimeout(resolve, 1000));
}
```

### 3. Real-time Subscriptions

Clean up subscriptions to prevent memory leaks:

```typescript
useEffect(() => {
  const subscriptionId = sdk.subscribe(pollId, ['vote_cast'], handleVote);
  
  return () => {
    sdk.unsubscribe(subscriptionId);
  };
}, [pollId]);
```

### 4. Security

Always validate poll configurations and sanitize user input:

```typescript
const validation = sdk.validatePoll(pollData);
if (!validation.isValid) {
  throw new Error(`Invalid poll: ${validation.errors.join(', ')}`);
}
```

### 5. Performance

Use pagination for large datasets and implement proper caching:

```typescript
// Use pagination
const polls = await sdk.listPolls(1, 50, { status: 'active' });

// Implement caching for frequently accessed data
const cachedResults = await getCachedPollResults(pollId) || 
                     await sdk.getPollResults(pollId);
```

## Advanced Features

### A/B Testing

```typescript
// Create A/B test
const test = analytics.createABTest(
  'Poll Layout Test',
  [
    { name: 'Variant A', config: { layout: 'grid' }, traffic: 50 },
    { name: 'Variant B', config: { layout: 'list' }, traffic: 50 }
  ],
  'Grid layout will increase engagement',
  1000
);

// Start test
analytics.startABTest(test.id);

// Track conversions
analytics.trackABTestConversion(test.id, 'variant-a', 'user-123');
```

### Predictive Analytics

```typescript
// Get poll predictions
const poll = await sdk.getPoll(pollId);
if (poll.data?.predictedOutcome) {
  console.log(`Predicted winner: ${poll.data.predictedOutcome.winningOption}`);
  console.log(`Confidence: ${poll.data.predictedOutcome.confidence}%`);
}
```

### Geographic Analytics

```typescript
const analytics = await sdk.getAnalytics({
  pollId: 'poll-123',
  metrics: ['geographic_distribution'],
  filters: { includeGeoData: true }
});
```

## Support

- **Documentation**: [https://docs.pollsystem.com](https://docs.pollsystem.com)
- **API Reference**: [https://api.pollsystem.com/docs](https://api.pollsystem.com/docs)
- **GitHub**: [https://github.com/pollsystem/enterprise-sdk](https://github.com/pollsystem/enterprise-sdk)
- **Support**: [support@pollsystem.com](mailto:support@pollsystem.com)

## License

MIT License - see [LICENSE](LICENSE) file for details.