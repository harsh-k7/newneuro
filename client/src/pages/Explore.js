import React, { useState, useEffect } from 'react';
import { useIdea } from '../context/IdeaContext';
import { useAuth } from '../context/AuthContext';
import IdeaCard from '../components/IdeaCard';
import axios from 'axios';

const Explore = () => {
  const { user } = useAuth();
  const { ideas, loading, filters, setFilters, fetchIdeas } = useIdea();
  const [matchLoading, setMatchLoading] = useState({});

  useEffect(() => {
    fetchIdeas();
  }, []);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleMatchRequest = async (ideaId) => {
    if (!user) return;
    
    setMatchLoading(prev => ({ ...prev, [ideaId]: true }));
    
    try {
      await axios.post('/matches', {
        ideaId,
        message: `Hi! I'm interested in collaborating on your idea. As a ${user.role}, I believe I can contribute valuable insights and help bring this project to life.`
      });
      
      // Show success message or update UI
      alert('Match request sent successfully!');
    } catch (error) {
      console.error('Failed to send match request:', error);
      alert('Failed to send match request. Please try again.');
    } finally {
      setMatchLoading(prev => ({ ...prev, [ideaId]: false }));
    }
  };

  const categories = [
    { value: '', label: 'All Categories' },
    { value: 'technology', label: 'Technology' },
    { value: 'environment', label: 'Environment' },
    { value: 'education', label: 'Education' },
    { value: 'healthcare', label: 'Healthcare' },
    { value: 'finance', label: 'Finance' },
    { value: 'social', label: 'Social' },
    { value: 'entertainment', label: 'Entertainment' },
    { value: 'other', label: 'Other' }
  ];

  const statusOptions = [
    { value: '', label: 'All Status' },
    { value: 'open', label: 'Open' },
    { value: 'in_progress', label: 'In Progress' },
    { value: 'completed', label: 'Completed' }
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Explore Innovative Ideas
          </h1>
          <p className="text-gray-600">
            Discover groundbreaking ideas and connect with innovative minds worldwide
          </p>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Search */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Search Ideas
              </label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search by title or keywords..."
                  value={filters.search}
                  onChange={(e) => handleFilterChange('search', e.target.value)}
                  className="form-input pl-10"
                />
                <i className="fas fa-search absolute left-3 top-3 text-gray-400"></i>
              </div>
            </div>

            {/* Category */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Category
              </label>
              <select
                value={filters.category}
                onChange={(e) => handleFilterChange('category', e.target.value)}
                className="form-input"
              >
                {categories.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Status */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Status
              </label>
              <select
                value={filters.status}
                onChange={(e) => handleFilterChange('status', e.target.value)}
                className="form-input"
              >
                {statusOptions.map((status) => (
                  <option key={status.value} value={status.value}>
                    {status.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Sort */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Sort By
              </label>
              <select
                value={filters.sort || 'newest'}
                onChange={(e) => handleFilterChange('sort', e.target.value)}
                className="form-input"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="impact">AI Impact Score</option>
                <option value="feasibility">AI Feasibility Score</option>
              </select>
            </div>
          </div>

          {/* Quick Filters */}
          <div className="mt-4">
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setFilters({ search: '', category: '', status: '', sort: 'newest' })}
                className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded-full hover:bg-gray-200 transition-colors"
              >
                Clear All
              </button>
              <button
                onClick={() => handleFilterChange('sort', 'impact')}
                className="px-3 py-1 text-sm bg-purple-100 text-purple-700 rounded-full hover:bg-purple-200 transition-colors"
              >
                <i className="fas fa-brain mr-1"></i>
                AI Recommended
              </button>
              <button
                onClick={() => handleFilterChange('status', 'open')}
                className="px-3 py-1 text-sm bg-green-100 text-green-700 rounded-full hover:bg-green-200 transition-colors"
              >
                <i className="fas fa-play mr-1"></i>
                Open for Collaboration
              </button>
            </div>
          </div>
        </div>

        {/* Results */}
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading ideas...</p>
          </div>
        ) : ideas.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <i className="fas fa-search text-gray-300 text-6xl mb-4"></i>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No ideas found
            </h3>
            <p className="text-gray-500 mb-6">
              Try adjusting your filters or search terms
            </p>
            <button
              onClick={() => setFilters({ search: '', category: '', status: '' })}
              className="btn-primary"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <>
            {/* Results Header */}
            <div className="flex justify-between items-center mb-6">
              <p className="text-gray-600">
                Found {ideas.length} idea{ideas.length !== 1 ? 's' : ''}
              </p>
              {user && (
                <a
                  href="/submit-idea"
                  className="btn-primary"
                >
                  <i className="fas fa-plus mr-2"></i>
                  Submit Idea
                </a>
              )}
            </div>

            {/* Ideas Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {ideas.map((idea) => (
                <IdeaCard
                  key={idea.id}
                  idea={idea}
                  onMatchRequest={handleMatchRequest}
                  showMatchButton={user && idea.userId !== user.id}
                />
              ))}
            </div>

            {/* Load More Button */}
            {ideas.length >= 20 && (
              <div className="text-center mt-8">
                <button className="btn-secondary">
                  <i className="fas fa-chevron-down mr-2"></i>
                  Load More Ideas
                </button>
              </div>
            )}
          </>
        )}

        {/* CTA Section for non-users */}
        {!user && (
          <div className="mt-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg p-8 text-center text-white">
            <h3 className="text-2xl font-bold mb-4">
              Ready to Share Your Ideas?
            </h3>
            <p className="text-blue-100 mb-6">
              Join Neuroo to submit your own ideas and connect with innovators worldwide
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="/register"
                className="bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-bold py-3 px-6 rounded-lg transition-colors"
              >
                Join Now
              </a>
              <a
                href="/login"
                className="bg-white bg-opacity-20 hover:bg-opacity-30 text-white font-bold py-3 px-6 rounded-lg transition-colors backdrop-blur-sm border border-white border-opacity-30"
              >
                Sign In
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Explore;
