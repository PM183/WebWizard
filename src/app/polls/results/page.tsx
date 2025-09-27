'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { mockSupabase } from '@/lib/supabase/mock';
import { mockPollsAPI, Poll } from '@/lib/mock/polls';

export default function PollResultsPage() {
  const [user, setUser] = useState<any>(null);
  const [polls, setPolls] = useState<Poll[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'active' | 'ended'>('all');

  const router = useRouter();

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    try {
      const { data } = await mockSupabase.auth.getUser();
      if (data.user) {
        setUser(data.user);
        await loadPolls();
      } else {
        router.push('/auth/login');
      }
    } catch (error) {
      router.push('/auth/login');
    } finally {
      setLoading(false);
    }
  };

  const loadPolls = async () => {
    try {
      const pollsData = await mockPollsAPI.getPolls();
      setPolls(pollsData);
    } catch (error) {
      console.error('Error loading polls:', error);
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

  const isPollEnded = (endDate: string) => {
    return new Date(endDate) <= new Date();
  };

  const getFilteredPolls = () => {
    switch (filter) {
      case 'active':
        return polls.filter(poll => poll.is_active && !isPollEnded(poll.ends_at));
      case 'ended':
        return polls.filter(poll => !poll.is_active || isPollEnded(poll.ends_at));
      default:
        return polls;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading results...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const filteredPolls = getFilteredPolls();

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
              <h1 className="text-2xl font-bold text-gray-900">Poll Results</h1>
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
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filter Tabs */}
        <div className="mb-6">
          <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg w-fit">
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                filter === 'all'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              All Polls ({polls.length})
            </button>
            <button
              onClick={() => setFilter('active')}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                filter === 'active'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Active ({polls.filter(p => p.is_active && !isPollEnded(p.ends_at)).length})
            </button>
            <button
              onClick={() => setFilter('ended')}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                filter === 'ended'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Ended ({polls.filter(p => !p.is_active || isPollEnded(p.ends_at)).length})
            </button>
          </div>
        </div>

        {filteredPolls.length === 0 ? (
          <div className="bg-white rounded-xl shadow-lg p-12 text-center">
            <div className="text-6xl mb-4">📊</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No {filter !== 'all' ? filter : ''} polls found
            </h3>
            <p className="text-gray-600">
              {filter === 'active' && 'No active polls at the moment.'}
              {filter === 'ended' && 'No ended polls yet.'}
              {filter === 'all' && 'No polls have been created yet.'}
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {filteredPolls.map((poll) => {
              const isEnded = isPollEnded(poll.ends_at);
              const isActive = poll.is_active && !isEnded;
              
              return (
                <div key={poll.id} className="bg-white rounded-xl shadow-lg p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="text-xl font-bold text-gray-900">{poll.title}</h3>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                          isActive 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {isActive ? 'Active' : 'Ended'}
                        </span>
                      </div>
                      <p className="text-gray-600 mb-3">{poll.description}</p>
                      <div className="flex items-center space-x-6 text-sm text-gray-500">
                        <span>📊 {poll.total_votes} total votes</span>
                        <span>📅 Created: {formatDate(poll.created_at)}</span>
                        <span>⏰ Ends: {formatDate(poll.ends_at)}</span>
                      </div>
                    </div>
                    <Link
                      href={`/polls/${poll.id}`}
                      className="text-blue-600 hover:text-blue-700 font-medium"
                    >
                      View Details
                    </Link>
                  </div>

                  {/* Results Visualization */}
                  <div className="border-t pt-4">
                    {user.role === 'admin' ? (
                      <>
                        <div className="flex justify-between items-center mb-3">
                          <h4 className="font-semibold text-gray-900">Admin Results View:</h4>
                          <Link
                            href={`/polls/${poll.id}/chart`}
                            className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700 transition-colors"
                          >
                            📊 View Chart
                          </Link>
                        </div>
                        <div className="space-y-3">
                          {poll.options
                            .sort((a, b) => b.votes - a.votes) // Sort by vote count
                            .map((option, index) => {
                              const percentage = poll.total_votes > 0 
                                ? (option.votes / poll.total_votes * 100).toFixed(1)
                                : '0';
                              
                              const isWinning = index === 0 && poll.total_votes > 0;
                              
                              return (
                                <div key={option.id} className="relative">
                                  <div className="flex justify-between items-center mb-1">
                                    <div className="flex items-center">
                                      <span className="font-medium text-gray-900">{option.text}</span>
                                      {isWinning && poll.total_votes > 0 && (
                                        <span className="ml-2 text-yellow-600">👑</span>
                                      )}
                                    </div>
                                    <span className="text-sm text-gray-600">
                                      {option.votes} votes ({percentage}%)
                                    </span>
                                  </div>
                                  <div className="w-full bg-gray-200 rounded-full h-2">
                                    <div 
                                      className={`h-2 rounded-full transition-all duration-500 ${
                                        isWinning ? 'bg-yellow-500' : 'bg-blue-600'
                                      }`}
                                      style={{ width: `${percentage}%` }}
                                    ></div>
                                  </div>
                                </div>
                              );
                            })}
                        </div>
                      </>
                    ) : (
                      <>
                        <h4 className="font-semibold text-gray-900 mb-3">Poll Status:</h4>
                        <div className="text-center py-6 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
                          <div className="text-gray-400 text-3xl mb-2">🔒</div>
                          <h3 className="font-medium text-gray-900 mb-2">Results Protected</h3>
                          <p className="text-gray-600 text-sm mb-3">
                            Detailed results are only visible to administrators.
                          </p>
                          <div className="bg-blue-50 border border-blue-200 rounded p-2 inline-block">
                            <p className="text-blue-800 text-sm">
                              <strong>Total votes:</strong> {poll.total_votes}
                            </p>
                          </div>
                        </div>
                      </>
                    )}
                    
                    {poll.total_votes === 0 && (
                      <div className="text-center py-4 text-gray-500">
                        No votes cast yet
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