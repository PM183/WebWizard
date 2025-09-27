'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { mockSupabase } from '@/lib/supabase/mock';
import { mockPollsAPI, Poll } from '@/lib/mock/polls';

export default function PollChartPage() {
  const [user, setUser] = useState<any>(null);
  const [poll, setPoll] = useState<Poll | null>(null);
  const [loading, setLoading] = useState(true);
  const [chartType, setChartType] = useState<'bar' | 'pie' | 'donut'>('bar');

  const router = useRouter();
  const params = useParams();
  const pollId = params.id as string;

  useEffect(() => {
    if (pollId) {
      checkUser();
    }
  }, [pollId]);

  const checkUser = async () => {
    try {
      const { data } = await mockSupabase.auth.getUser();
      if (data.user && data.user.role === 'admin') {
        setUser(data.user);
        await loadPollData();
      } else {
        router.push('/dashboard');
      }
    } catch (error) {
      router.push('/auth/login');
    } finally {
      setLoading(false);
    }
  };

  const loadPollData = async () => {
    try {
      const pollData = await mockPollsAPI.getPollById(pollId);
      if (pollData) {
        setPoll(pollData);
      } else {
        router.push('/polls');
      }
    } catch (error) {
      console.error('Error loading poll:', error);
      router.push('/polls');
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const colors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4', '#F97316', '#84CC16'];

  const BarChart = () => {
    if (!poll || poll.total_votes === 0) return <div className="text-center text-gray-500 py-8">No data to display</div>;

    const maxVotes = Math.max(...poll.options.map(opt => opt.votes));
    
    return (
      <div className="space-y-4">
        {poll.options.map((option, index) => {
          const percentage = (option.votes / poll.total_votes * 100).toFixed(1);
          const barWidth = maxVotes > 0 ? (option.votes / maxVotes * 100) : 0;
          
          return (
            <div key={option.id} className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-medium text-gray-900">{option.text}</span>
                <span className="text-sm text-gray-600">{option.votes} votes ({percentage}%)</span>
              </div>
              <div className="w-full bg-gray-200 rounded-lg h-8 relative overflow-hidden">
                <div 
                  className="h-full rounded-lg transition-all duration-1000 flex items-center justify-end pr-3"
                  style={{ 
                    width: `${barWidth}%`,
                    backgroundColor: colors[index % colors.length]
                  }}
                >
                  {option.votes > 0 && (
                    <span className="text-white font-semibold text-sm">{option.votes}</span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  const PieChart = () => {
    if (!poll || poll.total_votes === 0) {
      return (
        <div className="text-center text-gray-500 py-8">
          <div className="text-4xl mb-4">📊</div>
          <div className="text-lg font-semibold mb-2">No data to display</div>
          <div className="text-sm">This poll hasn't received any votes yet</div>
        </div>
      );
    }

    // Filter out options with no votes for cleaner display
    const optionsWithVotes = poll.options.filter((option: any) => option.votes > 0);
    
    if (optionsWithVotes.length === 0) {
      return (
        <div className="text-center text-gray-500 py-8">
          <div className="text-4xl mb-4">📊</div>
          <div className="text-lg font-semibold mb-2">No votes recorded</div>
          <div className="text-sm">All options have zero votes</div>
        </div>
      );
    }

    let cumulativeAngle = 0;
    const radius = 120;
    const centerX = 150;
    const centerY = 150;

    console.log('Poll data for chart:', poll);
    console.log('Total votes:', poll.total_votes);
    console.log('Options with votes:', optionsWithVotes.map((opt: any) => ({ text: opt.text, votes: opt.votes })));

    return (
      <div className="flex flex-col items-center">
        <svg width="300" height="300" className="mb-6" viewBox="0 0 300 300">
          {optionsWithVotes.map((option: any, index: number) => {
            const percentage = option.votes / poll.total_votes;
            const angle = percentage * 360;
            
            console.log(`Option ${option.text}: ${option.votes} votes, ${(percentage * 100).toFixed(1)}% (${angle.toFixed(1)}°)`);

            const startAngle = (cumulativeAngle - 90) * (Math.PI / 180);
            const endAngle = (cumulativeAngle + angle - 90) * (Math.PI / 180);
            
            const x1 = centerX + radius * Math.cos(startAngle);
            const y1 = centerY + radius * Math.sin(startAngle);
            const x2 = centerX + radius * Math.cos(endAngle);
            const y2 = centerY + radius * Math.sin(endAngle);
            
            const largeArc = angle > 180 ? 1 : 0;
            
            // Build path for pie slice
            const pathData = [
              `M ${centerX} ${centerY}`,
              `L ${x1.toFixed(2)} ${y1.toFixed(2)}`,
              `A ${radius} ${radius} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`,
              'Z'
            ].join(' ');

            console.log(`Path data for ${option.text}:`, pathData);

            // Get the original index for consistent coloring
            const originalIndex = poll.options.findIndex((opt: any) => opt.id === option.id);
            const color = colors[originalIndex % colors.length];

            const result = (
              <path
                key={option.id}
                d={pathData}
                fill={color}
                stroke="white"
                strokeWidth="2"
                className="hover:opacity-80 transition-opacity cursor-pointer"
                style={{ opacity: 1 }}
              />
            );

            cumulativeAngle += angle;
            return result;
          })}
          
          {/* Center circle for donut chart */}
          {chartType === 'donut' && (
            <circle
              cx={centerX}
              cy={centerY}
              r="60"
              fill="white"
              stroke="#E5E7EB"
              strokeWidth="2"
            />
          )}
          
          {/* Total votes in center for donut */}
          {chartType === 'donut' && (
            <>
              <text
                x={centerX}
                y={centerY - 5}
                textAnchor="middle"
                className="text-lg font-bold fill-gray-900"
                style={{ fontSize: '18px', fontWeight: 'bold' }}
              >
                {poll.total_votes}
              </text>
              <text
                x={centerX}
                y={centerY + 15}
                textAnchor="middle"
                className="text-sm fill-gray-600"
                style={{ fontSize: '14px' }}
              >
                Total Votes
              </text>
            </>
          )}
        </svg>
        
        {/* Legend */}
        <div className="grid grid-cols-2 gap-3 max-w-md">
          {optionsWithVotes.map((option: any, index: number) => {
            const percentage = (option.votes / poll.total_votes * 100).toFixed(1);
            const originalIndex = poll.options.findIndex((opt: any) => opt.id === option.id);
            const color = colors[originalIndex % colors.length];
            
            return (
              <div key={option.id} className="flex items-center space-x-2">
                <div 
                  className="w-4 h-4 rounded"
                  style={{ backgroundColor: color }}
                ></div>
                <span className="text-sm text-gray-700">
                  {option.text} ({percentage}%)
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading chart...</p>
        </div>
      </div>
    );
  }

  if (!user || !poll) {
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
                href={`/polls/${poll.id}`}
                className="text-blue-600 hover:text-blue-700"
              >
                ← Back to Poll
              </Link>
              <h1 className="text-2xl font-bold text-gray-900">Poll Analytics</h1>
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
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-xl shadow-lg p-8">
          {/* Poll Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{poll.title}</h1>
            <p className="text-gray-700 mb-4">{poll.description}</p>
            
            <div className="grid md:grid-cols-4 gap-4 p-4 bg-gray-50 rounded-lg">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{poll.total_votes}</div>
                <div className="text-sm text-gray-600">Total Votes</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">{poll.options.length}</div>
                <div className="text-sm text-gray-600">Options</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {poll.total_votes > 0 ? Math.max(...poll.options.map((opt: any) => opt.votes)) : 0}
                </div>
                <div className="text-sm text-gray-600">Highest Votes</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-yellow-600">
                  {poll.total_votes > 0 ? (poll.total_votes / poll.options.length).toFixed(1) : 0}
                </div>
                <div className="text-sm text-gray-600">Avg per Option</div>
              </div>
            </div>
          </div>

          {/* Chart Type Selector */}
          <div className="mb-6">
            <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg w-fit">
              <button
                onClick={() => setChartType('bar')}
                className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                  chartType === 'bar'
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                📊 Bar Chart
              </button>
              <button
                onClick={() => setChartType('pie')}
                className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                  chartType === 'pie'
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                🥧 Pie Chart
              </button>
              <button
                onClick={() => setChartType('donut')}
                className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                  chartType === 'donut'
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                🍩 Donut Chart
              </button>
            </div>
          </div>

          {/* Chart Display */}
          <div className="mb-8">
            {chartType === 'bar' && <BarChart />}
            {(chartType === 'pie' || chartType === 'donut') && <PieChart />}
          </div>

          {/* Poll Metadata */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <div className="grid md:grid-cols-2 gap-6 text-sm text-gray-600">
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Poll Information</h4>
                <div className="space-y-1">
                  <div><strong>Created:</strong> {formatDate(poll.created_at)}</div>
                  <div><strong>Ends:</strong> {formatDate(poll.ends_at)}</div>
                  <div><strong>Status:</strong> {poll.is_active ? 'Active' : 'Inactive'}</div>
                  <div><strong>Poll ID:</strong> {poll.id}</div>
                </div>
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Quick Actions</h4>
                <div className="space-y-2">
                  <Link
                    href="/polls/manage"
                    className="block text-blue-600 hover:text-blue-700"
                  >
                    → Manage All Polls
                  </Link>
                  <Link
                    href="/analytics"
                    className="block text-blue-600 hover:text-blue-700"
                  >
                    → View Analytics Dashboard
                  </Link>
                  <Link
                    href={`/polls/${poll.id}`}
                    className="block text-blue-600 hover:text-blue-700"
                  >
                    → Back to Poll Details
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}