'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { mockSupabase } from '@/lib/supabase/mock';
import { mockPollsAPI, Poll } from '@/lib/mock/polls';

export default function PollsListPage() {
  const [user, setUser] = useState<any>(null);
  const [polls, setPolls] = useState<Poll[]>([]);
  const [loading, setLoading] = useState(true);
  const [votingPollId, setVotingPollId] = useState<string | null>(null);
  const [userVotes, setUserVotes] = useState<{[key: string]: boolean}>({});

  const router = useRouter();

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    try {
      const { data } = await mockSupabase.auth.getUser();
      if (data.user) {
        setUser(data.user);
        await loadPolls(data.user.id);
      } else {
        router.push('/auth/login');
      }
    } catch (error) {
      router.push('/auth/login');
    } finally {
      setLoading(false);
    }
  };

  const loadPolls = async (userId: string) => {
    try {
      const pollsData = await mockPollsAPI.getActivePolls();
      setPolls(pollsData);

      // Check which polls the user has voted on
      const voteStatus: {[key: string]: boolean} = {};
      for (const poll of pollsData) {
        const hasVoted = await mockPollsAPI.hasUserVoted(poll.id, userId);
        voteStatus[poll.id] = hasVoted;
      }
      setUserVotes(voteStatus);
    } catch (error) {
      console.error('Error loading polls:', error);
    }
  };

  const handleVote = async (pollId: string, optionId: string) => {
    if (!user || userVotes[pollId]) return;

    setVotingPollId(pollId);
    try {
      const success = await mockPollsAPI.vote(pollId, optionId, user.id);
      if (success) {
        // Reload polls to get updated vote counts
        await loadPolls(user.id);
      } else {
        alert('You have already voted on this poll');
      }
    } catch (error) {
      console.error('Error voting:', error);
      alert('Error voting. Please try again.');
    } finally {
      setVotingPollId(null);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getTimeRemaining = (endDate: string) => {
    const end = new Date(endDate);
    const now = new Date();
    const diff = end.getTime() - now.getTime();
    
    if (diff <= 0) return 'Poll ended';
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    
    if (days > 0) return `${days} days left`;
    if (hours > 0) return `${hours} hours left`;
    return 'Less than 1 hour left';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading polls...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              <Link
                href="/dashboard"
                className="text-blue-600 hover:text-blue-700"
              >
                ← Back to Dashboard
              </Link>
              <h1 className="text-2xl font-bold text-gray-900">Available Polls</h1>
            </div>
            <div className="text-sm text-gray-600">
              <span className="font-semibold">{user.full_name || user.email}</span>
              <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">
                {user.role}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {polls.length === 0 ? (
          <div className="bg-white rounded-xl shadow-lg p-12 text-center">
            <div className="text-6xl mb-4">🗳️</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No Active Polls</h3>
            <p className="text-gray-600">Check back later for new polls to vote on!</p>
          </div>
        ) : (
          <div className="space-y-6">
            {polls.map((poll) => {
              const hasVoted = userVotes[poll.id];
              const isVoting = votingPollId === poll.id;
              
              return (
                <div key={poll.id} className="bg-white rounded-xl shadow-lg p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-gray-900 mb-2">{poll.title}</h3>
                      <p className="text-gray-600 mb-3">{poll.description}</p>
                      <div className="flex items-center space-x-6 text-sm text-gray-500">
                        <span>📊 {poll.total_votes} votes</span>
                        <span>⏰ {getTimeRemaining(poll.ends_at)}</span>
                        <span>📅 Ends: {formatDate(poll.ends_at)}</span>
                      </div>
                    </div>
                    {hasVoted && (
                      <div className="flex items-center space-x-2">
                        <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                          ✓ Voted
                        </span>
                        <Link
                          href={`/polls/${poll.id}`}
                          className="text-blue-600 hover:text-blue-700 font-medium text-sm"
                        >
                          View Results
                        </Link>
                      </div>
                    )}
                  </div>

                  {/* Poll Options */}
                  <div className="border-t pt-4">
                    {hasVoted ? (
                      // Show basic confirmation for users, detailed results for admins
                      <div className="space-y-3">
                        {user.role === 'admin' ? (
                          // Admin view - show detailed results
                          <>
                            <div className="flex justify-between items-center">
                              <h4 className="font-semibold text-gray-900">Results:</h4>
                              <Link
                                href={`/polls/${poll.id}/chart`}
                                className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700 transition-colors"
                              >
                                📊 View Chart
                              </Link>
                            </div>
                            {poll.options.map((option) => {
                              const percentage = poll.total_votes > 0 
                                ? (option.votes / poll.total_votes * 100).toFixed(1)
                                : '0';
                              
                              return (
                                <div key={option.id} className="relative">
                                  <div className="flex justify-between items-center mb-1">
                                    <span className="font-medium text-gray-900">{option.text}</span>
                                    <span className="text-sm text-gray-600">{option.votes} votes ({percentage}%)</span>
                                  </div>
                                  <div className="w-full bg-gray-200 rounded-full h-2">
                                    <div 
                                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                                      style={{ width: `${percentage}%` }}
                                    ></div>
                                  </div>
                                </div>
                              );
                            })}
                          </>
                        ) : (
                          // User view - show basic confirmation
                          <div className="text-center py-6 bg-green-50 rounded-lg border border-green-200">
                            <div className="text-green-600 text-4xl mb-2">✓</div>
                            <h4 className="font-semibold text-green-800 mb-1">Vote Recorded!</h4>
                            <p className="text-green-700 text-sm mb-3">Thank you for participating in this poll.</p>
                            <div className="text-xs text-green-600">
                              Total votes: {poll.total_votes}
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      // Show voting options if user hasn't voted
                      <div className="space-y-3">
                        <h4 className="font-semibold text-gray-900">Cast your vote:</h4>
                        {poll.options.map((option) => (
                          <button
                            key={option.id}
                            onClick={() => handleVote(poll.id, option.id)}
                            disabled={isVoting}
                            className="w-full text-left p-4 border border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <div className="flex justify-between items-center">
                              <span className="font-medium text-gray-900">{option.text}</span>
                              {isVoting && (
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                              )}
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}