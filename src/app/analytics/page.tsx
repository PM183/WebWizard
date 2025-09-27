'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { mockSupabase } from '@/lib/supabase/mock';
import { mockPollsAPI, Poll } from '@/lib/mock/polls';

export default function AnalyticsPage() {
  const [user, setUser] = useState<any>(null);
  const [polls, setPolls] = useState<Poll[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalPolls: 0,
    activePolls: 0,
    totalVotes: 0,
    avgVotesPerPoll: 0,
    mostPopularPoll: null as Poll | null,
    recentActivity: [] as any[]
  });

  const router = useRouter();

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    try {
      const { data } = await mockSupabase.auth.getUser();
      if (data.user && data.user.role === 'admin') {
        setUser(data.user);
        await loadAnalytics();
      } else {
        router.push('/dashboard');
      }
    } catch (error) {
      router.push('/auth/login');
    } finally {
      setLoading(false);
    }
  };

  const loadAnalytics = async () => {
    try {
      const pollsData = await mockPollsAPI.getPolls();
      setPolls(pollsData);

      // Calculate statistics
      const totalPolls = pollsData.length;
      const activePolls = pollsData.filter(poll => poll.is_active && new Date(poll.ends_at) > new Date()).length;
      const totalVotes = pollsData.reduce((sum, poll) => sum + poll.total_votes, 0);
      const avgVotesPerPoll = totalPolls > 0 ? Math.round(totalVotes / totalPolls) : 0;
      const mostPopularPoll = pollsData.reduce((max, poll) => 
        (max.total_votes > poll.total_votes) ? max : poll, pollsData[0] || null
      );

      // Recent activity (last 5 polls)
      const recentActivity = pollsData
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        .slice(0, 5);

      setStats({
        totalPolls,
        activePolls,
        totalVotes,
        avgVotesPerPoll,
        mostPopularPoll,
        recentActivity
      });
    } catch (error) {
      console.error('Error loading analytics:', error);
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
          <p className="text-gray-600">Loading analytics...</p>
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
              <h1 className="text-2xl font-bold text-gray-900">Analytics Dashboard</h1>
            </div>
            <div className="text-sm text-gray-600">
              <span className="font-semibold">{user.full_name || user.email}</span>
              <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">
                Admin
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-lg">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-blue-100">
                <span className="text-2xl">📊</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Polls</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalPolls}</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-lg">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-green-100">
                <span className="text-2xl">✅</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Active Polls</p>
                <p className="text-2xl font-bold text-gray-900">{stats.activePolls}</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-lg">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-purple-100">
                <span className="text-2xl">🗳️</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Votes</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalVotes}</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-lg">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-yellow-100">
                <span className="text-2xl">📈</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Avg Votes/Poll</p>
                <p className="text-2xl font-bold text-gray-900">{stats.avgVotesPerPoll}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Most Popular Poll */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">🏆 Most Popular Poll</h3>
            {stats.mostPopularPoll ? (
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium text-gray-900">{stats.mostPopularPoll.title}</h4>
                  <p className="text-sm text-gray-600">{stats.mostPopularPoll.description}</p>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Total Votes:</span>
                  <span className="font-semibold text-blue-600">{stats.mostPopularPoll.total_votes}</span>
                </div>
                <div className="space-y-2">
                  {stats.mostPopularPoll.options
                    .sort((a, b) => b.votes - a.votes)
                    .slice(0, 3)
                    .map((option, index) => {
                      const percentage = stats.mostPopularPoll!.total_votes > 0 
                        ? (option.votes / stats.mostPopularPoll!.total_votes * 100).toFixed(1)
                        : '0';
                      
                      return (
                        <div key={option.id} className="flex justify-between items-center">
                          <span className="text-sm text-gray-700">
                            {index + 1}. {option.text}
                          </span>
                          <span className="text-sm font-medium text-gray-900">
                            {option.votes} ({percentage}%)
                          </span>
                        </div>
                      );
                    })}
                </div>
                <Link
                  href={`/polls/${stats.mostPopularPoll.id}`}
                  className="inline-block text-blue-600 hover:text-blue-700 text-sm font-medium mr-4"
                >
                  View Poll Details →
                </Link>
                <Link
                  href={`/polls/${stats.mostPopularPoll.id}/chart`}
                  className="inline-block bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700 transition-colors"
                >
                  📊 View Chart
                </Link>
              </div>
            ) : (
              <div className="text-center text-gray-500 py-8">
                <p>No polls created yet</p>
              </div>
            )}
          </div>

          {/* Recent Activity */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">📅 Recent Activity</h3>
            {stats.recentActivity.length > 0 ? (
              <div className="space-y-4">
                {stats.recentActivity.map((poll) => (
                  <div key={poll.id} className="flex justify-between items-start p-3 bg-gray-50 rounded-lg">
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900 text-sm">{poll.title}</h4>
                      <p className="text-xs text-gray-500 mt-1">
                        Created {formatDate(poll.created_at)}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-semibold text-blue-600">{poll.total_votes}</div>
                      <div className="text-xs text-gray-500">votes</div>
                    </div>
                  </div>
                ))}
                <Link
                  href="/polls/manage"
                  className="inline-block text-blue-600 hover:text-blue-700 text-sm font-medium"
                >
                  View All Polls →
                </Link>
              </div>
            ) : (
              <div className="text-center text-gray-500 py-8">
                <p>No recent activity</p>
              </div>
            )}
          </div>
        </div>

        {/* Poll Performance Table */}
        {polls.length > 0 && (
          <div className="mt-8 bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">📊 Poll Performance</h3>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Poll Title
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Votes
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Created
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {polls
                    .sort((a, b) => b.total_votes - a.total_votes)
                    .map((poll) => (
                      <tr key={poll.id}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{poll.title}</div>
                          <div className="text-sm text-gray-500 truncate max-w-xs">{poll.description}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            poll.is_active && new Date(poll.ends_at) > new Date()
                              ? 'bg-green-100 text-green-800'
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {poll.is_active && new Date(poll.ends_at) > new Date() ? 'Active' : 'Ended'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {poll.total_votes}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {formatDate(poll.created_at)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <Link
                            href={`/polls/${poll.id}`}
                            className="text-blue-600 hover:text-blue-900 mr-3"
                          >
                            View
                          </Link>
                          <Link
                            href="/polls/manage"
                            className="text-gray-600 hover:text-gray-900"
                          >
                            Manage
                          </Link>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}