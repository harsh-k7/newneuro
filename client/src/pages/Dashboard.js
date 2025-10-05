import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useIdea } from '../context/IdeaContext';
import IdeaCard from '../components/IdeaCard';
import MatchCard from '../components/MatchCard';
import axios from 'axios';

const Dashboard = () => {
  const { user } = useAuth();
  const { myIdeas, fetchMyIdeas } = useIdea();
  const [matches, setMatches] = useState([]);
  const [stats, setStats] = useState({
    totalIdeas: 0,
    totalMatches: 0,
    acceptedMatches: 0,
    pendingMatches: 0
  });
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      await fetchMyIdeas();
      await fetchMatches();
      await fetchStats();
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMatches = async () => {
    try {
      const response = await axios.get('/matches/my-matches');
      setMatches(response.data);
    } catch (error) {
      console.error('Failed to fetch matches:', error);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await axios.get('/users/stats');
      setStats(response.data);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  const handleMatchAction = async (matchId, action) => {
    try {
      await axios.put(`/matches/${matchId}`, { status: action });
      fetchMatches(); // Refresh matches
      fetchStats(); // Refresh stats
    } catch (error) {
      console.error(`Failed to ${action} match:`, error);
    }
  };

  const getRoleDisplay = (role) => {
    const roles = {
      citizen: 'Innovator',
      techie: 'Developer',
      founder: 'Founder',
      investor: 'Investor'
    };
    return roles[role] || role;
  };

  const getRoleIcon = (role) => {
    const icons = {
      citizen: 'fas fa-lightbulb',
      techie: 'fas fa-code',
      founder: 'fas fa-rocket',
      investor: 'fas fa-chart-line'
    };
    return icons[role] || 'fas fa-user';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                <i className={`${getRoleIcon(user.role)} text-white text-2xl`}></i>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Welcome back, {user.firstName}!
                </h1>
                <p className="text-gray-600">
                  {getRoleDisplay(user.role)} • Member since {new Date(user.createdAt).getFullYear()}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-6">
          <nav className="flex space-x-8">
            {[
              { id: 'overview', label: 'Overview', icon: 'fas fa-chart-pie' },
              { id: 'ideas', label: 'My Ideas', icon: 'fas fa-lightbulb' },
              { id: 'matches', label: 'Matches', icon: 'fas fa-handshake' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 py-2 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <i className={tab.icon}></i>
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Content */}
        {activeTab === 'overview' && (
          <div>
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <div className="bg-white p-6 rounded-lg shadow-sm">
                <div className="flex items-center">
                  <div className="p-2 bg-blue-50 rounded-lg">
                    <i className="fas fa-lightbulb text-blue-600 text-xl"></i>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Total Ideas</p>
                    <p className="text-2xl font-semibold text-gray-900">{stats.totalIdeas}</p>
                  </div>
                </div>
              </div>
              
              <div className="bg-white p-6 rounded-lg shadow-sm">
                <div className="flex items-center">
                  <div className="p-2 bg-green-50 rounded-lg">
                    <i className="fas fa-handshake text-green-600 text-xl"></i>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Total Matches</p>
                    <p className="text-2xl font-semibold text-gray-900">{stats.totalMatches}</p>
                  </div>
                </div>
              </div>
              
              <div className="bg-white p-6 rounded-lg shadow-sm">
                <div className="flex items-center">
                  <div className="p-2 bg-yellow-50 rounded-lg">
                    <i className="fas fa-clock text-yellow-600 text-xl"></i>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Pending</p>
                    <p className="text-2xl font-semibold text-gray-900">{stats.pendingMatches}</p>
                  </div>
                </div>
              </div>
              
              <div className="bg-white p-6 rounded-lg shadow-sm">
                <div className="flex items-center">
                  <div className="p-2 bg-purple-50 rounded-lg">
                    <i className="fas fa-check-circle text-purple-600 text-xl"></i>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Accepted</p>
                    <p className="text-2xl font-semibold text-gray-900">{stats.acceptedMatches}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Recent Ideas
                </h3>
                {myIdeas.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">
                    No ideas submitted yet
                  </p>
                ) : (
                  <div className="space-y-4">
                    {myIdeas.slice(0, 3).map((idea) => (
                      <IdeaCard
                        key={idea.id}
                        idea={idea}
                        showMatchButton={false}
                      />
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Recent Matches
                </h3>
                {matches.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">
                    No matches yet
                  </p>
                ) : (
                  <div className="space-y-4">
                    {matches.slice(0, 3).map((match) => (
                      <MatchCard
                        key={match.id}
                        match={match}
                        onAccept={(id) => handleMatchAction(id, 'accepted')}
                        onDecline={(id) => handleMatchAction(id, 'declined')}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'ideas' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">My Ideas</h2>
              <a
                href="/submit-idea"
                className="btn-primary"
              >
                <i className="fas fa-plus mr-2"></i>
                New Idea
              </a>
            </div>
            
            {myIdeas.length === 0 ? (
              <div className="bg-white rounded-lg shadow-sm p-12 text-center">
                <i className="fas fa-lightbulb text-gray-300 text-6xl mb-4"></i>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No ideas yet
                </h3>
                <p className="text-gray-500 mb-6">
                  Share your first innovative idea with the community
                </p>
                <a href="/submit-idea" className="btn-primary">
                  Submit Your First Idea
                </a>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {myIdeas.map((idea) => (
                  <IdeaCard
                    key={idea.id}
                    idea={idea}
                    showMatchButton={false}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'matches' && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Collaboration Requests</h2>
            
            {matches.length === 0 ? (
              <div className="bg-white rounded-lg shadow-sm p-12 text-center">
                <i className="fas fa-handshake text-gray-300 text-6xl mb-4"></i>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No matches yet
                </h3>
                <p className="text-gray-500 mb-6">
                  Start exploring ideas to find potential collaborators
                </p>
                <a href="/explore" className="btn-primary">
                  Explore Ideas
                </a>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {matches.map((match) => (
                  <MatchCard
                    key={match.id}
                    match={match}
                    onAccept={(id) => handleMatchAction(id, 'accepted')}
                    onDecline={(id) => handleMatchAction(id, 'declined')}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
