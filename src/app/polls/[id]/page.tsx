'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { mockSupabase } from '@/lib/supabase/mock';
import { mockPollsAPI, Poll, Vote } from '@/lib/mock/polls';

export default function PollDetailPage() {
  const [user, setUser] = useState<any>(null);
  const [poll, setPoll] = useState<Poll | null>(null);
  const [userVote, setUserVote] = useState<Vote | null>(null);
  const [loading, setLoading] = useState(true);
  const [votingOptionIds, setVotingOptionIds] = useState<string[]>([]);
  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);
  const [isSubmittingVote, setIsSubmittingVote] = useState(false);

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
      if (data.user) {
        setUser(data.user);
        await loadPollData(data.user.id);
      } else {
        router.push('/auth/login');
      }
    } catch (error) {
      router.push('/auth/login');
    } finally {
      setLoading(false);
    }
  };

  const loadPollData = async (userId: string) => {
    try {
      const pollData = await mockPollsAPI.getPollById(pollId);
      if (pollData) {
        setPoll(pollData);
        const vote = await mockPollsAPI.getUserVote(pollId, userId);
        setUserVote(vote);
      } else {
        router.push('/polls');
      }
    } catch (error) {
      console.error('Error loading poll:', error);
      router.push('/polls');
    }
  };

  const handleVote = async (optionId?: string) => {
    if (!user || userVote) return;

    let optionsToVote: string[] = [];
    
    if (poll?.allow_multiple) {
      // Multi-choice voting - use selected options
      if (selectedOptions.length === 0) {
        alert('Please select at least one option');
        return;
      }
      optionsToVote = selectedOptions;
    } else {
      // Single choice voting - use the clicked option
      if (!optionId) return;
      optionsToVote = [optionId];
    }

    setIsSubmittingVote(true);
    try {
      const success = await mockPollsAPI.vote(pollId, optionsToVote, user.id);
      if (success) {
        await loadPollData(user.id);
      } else {
        alert('You have already voted on this poll');
      }
    } catch (error) {
      console.error('Error voting:', error);
      alert('Error voting. Please try again.');
    } finally {
      setIsSubmittingVote(false);
    }
  };

  const toggleOptionSelection = (optionId: string) => {
    if (!poll?.allow_multiple) return;
    
    console.log('Toggling option:', optionId);
    console.log('Current selected options:', selectedOptions);
    
    setSelectedOptions(prev => {
      if (prev.includes(optionId)) {
        const newSelected = prev.filter(id => id !== optionId);
        console.log('Removing option, new selection:', newSelected);
        return newSelected;
      } else {
        const newSelected = [...prev, optionId];
        console.log('Adding option, new selection:', newSelected);
        return newSelected;
      }
    });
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

  const getTimeRemaining = (endDate: string) => {
    const end = new Date(endDate);
    const now = new Date();
    const diff = end.getTime() - now.getTime();
    
    if (diff <= 0) return { text: 'Poll ended', color: 'text-red-600' };
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (days > 7) return { text: `${days} days remaining`, color: 'text-green-600' };
    if (days > 1) return { text: `${days} days remaining`, color: 'text-yellow-600' };
    if (days === 1) return { text: `1 day remaining`, color: 'text-yellow-600' };
    if (hours > 1) return { text: `${hours} hours remaining`, color: 'text-orange-600' };
    if (hours === 1) return { text: `1 hour remaining`, color: 'text-red-600' };
    return { text: `${minutes} minutes remaining`, color: 'text-red-600' };
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading poll...</p>
        </div>
      </div>
    );
  }

  if (!user || !poll) {
    return null;
  }

  const timeRemaining = getTimeRemaining(poll.ends_at);
  const isPollActive = new Date(poll.ends_at) > new Date() && poll.is_active;
  const canVote = isPollActive && !userVote;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              <Link
                href="/polls"
                className="text-blue-600 hover:text-blue-700"
              >
                ← Back to Polls
              </Link>
              <h1 className="text-2xl font-bold text-gray-900">Poll Details</h1>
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
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-xl shadow-lg p-8">
          {/* Poll Header */}
          <div className="mb-8">
            <div className="flex justify-between items-start mb-4">
              <h1 className="text-3xl font-bold text-gray-900">{poll.title}</h1>
              <div className="text-right">
                {isPollActive ? (
                  <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                    Active
                  </span>
                ) : (
                  <span className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm font-medium">
                    Ended
                  </span>
                )}
              </div>
            </div>
            
            <p className="text-lg text-gray-700 mb-6">{poll.description}</p>
            
            <div className="grid md:grid-cols-3 gap-4 p-4 bg-gray-50 rounded-lg">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{poll.total_votes}</div>
                <div className="text-sm text-gray-600">Total Votes</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">{poll.options.length}</div>
                <div className="text-sm text-gray-600">Options</div>
              </div>
              <div className="text-center">
                <div className={`text-sm font-medium ${timeRemaining.color}`}>
                  {timeRemaining.text}
                </div>
                <div className="text-xs text-gray-600">Ends: {formatDate(poll.ends_at)}</div>
              </div>
            </div>
            
            {userVote && user.role !== 'admin' && (
              <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center">
                  <span className="text-green-600 mr-2">✓</span>
                  <span className="text-green-800 font-medium">
                    You voted for: {
                      userVote.option_ids && userVote.option_ids.length > 0
                        ? userVote.option_ids.map((optId: any) => 
                            poll.options.find((opt: any) => opt.id === optId)?.text
                          ).join(', ')
                        : userVote.option_id 
                          ? poll.options.find((opt: any) => opt.id === userVote.option_id)?.text
                          : 'Unknown option'
                    }
                  </span>
                </div>
              </div>
            )}

            {userVote && user.role === 'admin' && (
              <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <span className="text-blue-600 mr-2">👑</span>
                    <span className="text-blue-800 font-medium">
                      Admin View: You voted for {
                        userVote.option_ids && userVote.option_ids.length > 0
                          ? userVote.option_ids.map((optId: any) => 
                              poll.options.find((opt: any) => opt.id === optId)?.text
                            ).join(', ')
                          : userVote.option_id 
                            ? poll.options.find((opt: any) => opt.id === userVote.option_id)?.text
                            : 'Unknown option'
                      }
                    </span>
                  </div>
                  <Link
                    href={`/polls/${poll.id}/chart`}
                    className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700 transition-colors"
                  >
                    📊 View Chart
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Voting Section */}
          <div className="space-y-6">
            {canVote ? (
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                  Cast Your Vote
                  {poll.allow_multiple && (
                    <span className="ml-2 text-sm font-normal text-blue-600">
                      (You can select multiple options)
                    </span>
                  )}
                </h2>
                <div className="space-y-3">
                  {poll.options.map((option: any) => (
                    poll.allow_multiple ? (
                      <div
                        key={option.id}
                        className={`p-4 border-2 rounded-lg cursor-pointer transition-colors ${
                          selectedOptions.includes(option.id)
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200 hover:border-blue-300 hover:bg-blue-25'
                        }`}
                        onClick={() => toggleOptionSelection(option.id)}
                      >
                        <div className="flex items-center">
                          <input
                            type="checkbox"
                            checked={selectedOptions.includes(option.id)}
                            onChange={() => toggleOptionSelection(option.id)}
                            className="h-5 w-5 text-blue-600 focus:ring-blue-500 border-gray-300 rounded mr-3"
                          />
                          <span className="font-medium text-gray-900">{option.text}</span>
                        </div>
                      </div>
                    ) : (
                      <button
                        key={option.id}
                        onClick={() => handleVote(option.id)}
                        disabled={isSubmittingVote}
                        className="w-full text-left p-4 border-2 border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:border-blue-500"
                      >
                        <div className="flex justify-between items-center">
                          <span className="font-medium text-gray-900">{option.text}</span>
                          {isSubmittingVote && (
                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
                          )}
                        </div>
                      </button>
                    )
                  ))}
                </div>
                {poll.allow_multiple && (
                  <div className="mt-6 flex justify-center">
                    <button
                      onClick={() => handleVote()}
                      disabled={isSubmittingVote || selectedOptions.length === 0}
                      className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      {isSubmittingVote ? (
                        <div className="flex items-center">
                          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                          Submitting Vote...
                        </div>
                      ) : (
                        `Submit Vote${selectedOptions.length > 1 ? 's' : ''} (${selectedOptions.length} selected)`
                      )}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div>
                {user.role === 'admin' ? (
                  // Admin view - detailed results with chart button
                  <>
                    <div className="flex justify-between items-center mb-4">
                      <h2 className="text-xl font-semibold text-gray-900">Admin Results View</h2>
                      <Link
                        href={`/polls/${poll.id}/chart`}
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        📊 View Interactive Chart
                      </Link>
                    </div>
                    <div className="space-y-4">
                      {poll.options.map((option: any) => {
                        const percentage = poll.total_votes > 0 
                          ? (option.votes / poll.total_votes * 100).toFixed(1)
                          : '0';
                        
                        const isUserChoice = userVote?.option_ids 
                          ? userVote.option_ids.includes(option.id)
                          : userVote?.option_id === option.id;
                        
                        return (
                          <div key={option.id} className={`p-4 rounded-lg border-2 ${
                            isUserChoice 
                              ? 'border-green-500 bg-green-50' 
                              : 'border-gray-200 bg-gray-50'
                          }`}>
                            <div className="flex justify-between items-center mb-2">
                              <div className="flex items-center">
                                <span className="font-medium text-gray-900">{option.text}</span>
                                {isUserChoice && (
                                  <span className="ml-2 text-green-600 font-medium">(Your vote)</span>
                                )}
                              </div>
                              <span className="text-sm text-gray-600">
                                {option.votes} votes ({percentage}%)
                              </span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-3">
                              <div 
                                className={`h-3 rounded-full transition-all duration-500 ${
                                  isUserChoice ? 'bg-green-600' : 'bg-blue-600'
                                }`}
                                style={{ width: `${percentage}%` }}
                              ></div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </>
                ) : poll.show_results_to_users ? (
                  // User view - show results (admin enabled it)
                  <>
                    <h2 className="text-xl font-semibold text-gray-900 mb-4">Poll Results</h2>
                    <div className="space-y-4">
                      {poll.options.map((option: any) => {
                        const percentage = poll.total_votes > 0 
                          ? (option.votes / poll.total_votes * 100).toFixed(1)
                          : '0';
                        
                        const isUserChoice = userVote?.option_ids 
                          ? userVote.option_ids.includes(option.id)
                          : userVote?.option_id === option.id;
                        
                        return (
                          <div key={option.id} className={`p-4 rounded-lg border-2 ${
                            isUserChoice 
                              ? 'border-green-500 bg-green-50' 
                              : 'border-gray-200 bg-gray-50'
                          }`}>
                            <div className="flex justify-between items-center mb-2">
                              <div className="flex items-center">
                                <span className="font-medium text-gray-900">{option.text}</span>
                                {isUserChoice && (
                                  <span className="ml-2 text-green-600 font-medium">(Your choice)</span>
                                )}
                              </div>
                              <span className="text-sm text-gray-600">
                                {option.votes} votes ({percentage}%)
                              </span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-3">
                              <div 
                                className={`h-3 rounded-full transition-all duration-500 ${
                                  isUserChoice ? 'bg-green-600' : 'bg-blue-600'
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
                  // User view - results hidden by admin
                  <>
                    <h2 className="text-xl font-semibold text-gray-900 mb-4">Poll Results</h2>
                    <div className="space-y-3">
                      <div className="text-center py-8 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
                        <div className="text-gray-400 text-4xl mb-3">🔒</div>
                        <h3 className="text-lg font-medium text-gray-900 mb-2">Results Hidden</h3>
                        <p className="text-gray-600 text-sm mb-4">
                          The poll creator has chosen to keep detailed results private.
                        </p>
                        <div className="bg-blue-50 border border-blue-200 rounded p-3 inline-block">
                          <p className="text-blue-800 text-sm">
                            <strong>Total participants:</strong> {poll.total_votes} votes
                          </p>
                        </div>
                        {userVote && (
                          <div className="mt-4 bg-green-50 border border-green-200 rounded p-3 inline-block">
                            <p className="text-green-800 text-sm">
                              <strong>Your choice:</strong> {
                                userVote.option_ids && userVote.option_ids.length > 0
                                  ? userVote.option_ids.map((optId: any) => 
                                      poll.options.find((opt: any) => opt.id === optId)?.text
                                    ).join(', ')
                                  : userVote.option_id 
                                    ? poll.options.find((opt: any) => opt.id === userVote.option_id)?.text
                                    : 'Unknown option'
                              }
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Poll Metadata */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <div className="text-sm text-gray-500">
              <div className="flex justify-between">
                <span>Created: {formatDate(poll.created_at)}</span>
                <span>Poll ID: {poll.id}</span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}