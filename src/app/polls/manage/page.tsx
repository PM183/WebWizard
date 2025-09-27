'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { mockSupabase } from '@/lib/supabase/mock';
import { mockPollsAPI, Poll } from '@/lib/mock/polls';

export default function ManagePollsPage() {
  const [user, setUser] = useState<any>(null);
  const [polls, setPolls] = useState<Poll[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const router = useRouter();

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    try {
      const { data } = await mockSupabase.auth.getUser();
      if (data.user && data.user.role === 'admin') {
        setUser(data.user);
        await loadPolls();
      } else {
        router.push('/dashboard');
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

  const togglePollStatus = async (pollId: string) => {
    setActionLoading(pollId);
    try {
      await mockPollsAPI.togglePollStatus(pollId);
      await loadPolls(); // Reload polls
    } catch (error) {
      console.error('Error toggling poll status:', error);
    } finally {
      setActionLoading(null);
    }
  };

  const deletePoll = async (pollId: string) => {
    if (!confirm('Are you sure you want to delete this poll? This action cannot be undone.')) {
      return;
    }

    setActionLoading(pollId);
    try {
      await mockPollsAPI.deletePoll(pollId);
      await loadPolls(); // Reload polls
    } catch (error) {
      console.error('Error deleting poll:', error);
    } finally {
      setActionLoading(null);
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

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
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
              <h1 className="text-2xl font-bold text-gray-900">Manage Polls</h1>
            </div>
            <div className="flex items-center space-x-4">
              <Link
                href="/polls/create"
                className="bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
              >
                Create New Poll
              </Link>
              <div className="text-sm text-gray-600">
                <span className="font-semibold">{user.full_name || user.email}</span>
                <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">
                  Admin
                </span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {polls.length === 0 ? (
          <div className="bg-white rounded-xl shadow-lg p-12 text-center">
            <div className="text-6xl mb-4">📊</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No Polls Yet</h3>
            <p className="text-gray-600 mb-6">Create your first poll to get started!</p>
            <Link
              href="/polls/create"
              className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
            >
              Create First Poll
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {polls.map((poll) => (
              <div key={poll.id} className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-xl font-bold text-gray-900">{poll.title}</h3>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        poll.is_active 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {poll.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    <p className="text-gray-600 mb-3">{poll.description}</p>
                    <div className="flex items-center space-x-6 text-sm text-gray-500">
                      <span>📊 {poll.total_votes} votes</span>
                      <span>📝 {poll.options.length} options</span>
                      <span>📅 Created: {formatDate(poll.created_at)}</span>
                      <span>⏰ Ends: {formatDate(poll.ends_at)}</span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Link
                      href={`/polls/${poll.id}`}
                      className="text-blue-600 hover:text-blue-700 font-medium"
                    >
                      View
                    </Link>
                    <button
                      onClick={() => togglePollStatus(poll.id)}
                      disabled={actionLoading === poll.id}
                      className={`px-3 py-1 rounded font-medium text-sm transition-colors ${
                        poll.is_active
                          ? 'bg-yellow-600 text-white hover:bg-yellow-700'
                          : 'bg-green-600 text-white hover:bg-green-700'
                      } disabled:opacity-50`}
                    >
                      {actionLoading === poll.id ? '...' : poll.is_active ? 'Deactivate' : 'Activate'}
                    </button>
                    <button
                      onClick={() => deletePoll(poll.id)}
                      disabled={actionLoading === poll.id}
                      className="px-3 py-1 bg-red-600 text-white rounded font-medium text-sm hover:bg-red-700 transition-colors disabled:opacity-50"
                    >
                      {actionLoading === poll.id ? '...' : 'Delete'}
                    </button>
                  </div>
                </div>

                {/* Poll Options Preview */}
                <div className="border-t pt-4">
                  <h4 className="font-semibold text-gray-900 mb-2">Options:</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {poll.options.map((option) => (
                      <div key={option.id} className="bg-gray-50 p-3 rounded-lg">
                        <p className="text-sm font-medium text-gray-900">{option.text}</p>
                        <p className="text-xs text-gray-500">{option.votes} votes</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}