import React from 'react';
import { useAuth } from '../context/AuthContext';

const IdeaCard = ({ idea, onMatchRequest, showMatchButton = true }) => {
  const { user } = useAuth();

  const getCategoryIcon = (category) => {
    const icons = {
      technology: 'fas fa-laptop-code',
      environment: 'fas fa-leaf',
      education: 'fas fa-graduation-cap',
      healthcare: 'fas fa-heartbeat',
      finance: 'fas fa-coins',
      social: 'fas fa-users',
      entertainment: 'fas fa-film',
      other: 'fas fa-lightbulb'
    };
    return icons[category] || icons.other;
  };

  const getStatusColor = (status) => {
    const colors = {
      open: 'bg-green-100 text-green-800',
      in_progress: 'bg-yellow-100 text-yellow-800',
      completed: 'bg-blue-100 text-blue-800',
      private: 'bg-gray-100 text-gray-800'
    };
    return colors[status] || colors.open;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const handleMatchRequest = () => {
    if (onMatchRequest) {
      onMatchRequest(idea.id);
    }
  };

  const isOwnIdea = user && idea.userId === user.id;

  return (
    <div className="card hover:shadow-lg transition-all duration-300 fade-in-up">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-blue-50 rounded-lg">
            <i className={`${getCategoryIcon(idea.category)} text-blue-600`}></i>
          </div>
          <div>
            <h3 className="font-semibold text-lg text-gray-900 line-clamp-2">
              {idea.title}
            </h3>
            <p className="text-sm text-gray-500">
              by {idea.User ? `${idea.User.firstName} ${idea.User.lastName}` : 'Anonymous'}
            </p>
          </div>
        </div>
        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(idea.status)}`}>
          {idea.status.replace('_', ' ').toUpperCase()}
        </span>
      </div>

      {/* Description */}
      <p className="text-gray-700 mb-4 line-clamp-3">
        {idea.description}
      </p>

      {/* AI Analysis */}
      {idea.aiAnalysis && (
        <div className="bg-purple-50 p-3 rounded-lg mb-4">
          <div className="flex items-center mb-2">
            <i className="fas fa-brain text-purple-600 mr-2"></i>
            <span className="text-sm font-medium text-purple-800">AI Analysis</span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>
              <span className="text-gray-600">Impact Score:</span>
              <span className="ml-1 font-medium text-purple-700">
                {idea.aiAnalysis.impactScore}/10
              </span>
            </div>
            <div>
              <span className="text-gray-600">Feasibility:</span>
              <span className="ml-1 font-medium text-purple-700">
                {idea.aiAnalysis.feasibilityScore}/10
              </span>
            </div>
          </div>
          {idea.aiAnalysis.keywords && idea.aiAnalysis.keywords.length > 0 && (
            <div className="mt-2">
              <div className="flex flex-wrap gap-1">
                {idea.aiAnalysis.keywords.slice(0, 3).map((keyword, index) => (
                  <span
                    key={index}
                    className="px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded-full"
                  >
                    {keyword}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
        <div className="flex items-center space-x-4 text-sm text-gray-500">
          <div className="flex items-center space-x-1">
            <i className="fas fa-calendar"></i>
            <span>{formatDate(idea.createdAt)}</span>
          </div>
          <div className="flex items-center space-x-1">
            <i className="fas fa-tag"></i>
            <span className="capitalize">{idea.category}</span>
          </div>
        </div>

        {showMatchButton && !isOwnIdea && (
          <button
            onClick={handleMatchRequest}
            className="btn-primary text-sm"
          >
            <i className="fas fa-handshake mr-2"></i>
            Connect
          </button>
        )}
      </div>
    </div>
  );
};

export default IdeaCard;
