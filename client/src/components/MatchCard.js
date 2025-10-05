import React from 'react';
import { useAuth } from '../context/AuthContext';

const MatchCard = ({ match, onAccept, onDecline }) => {
  const { user } = useAuth();

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      accepted: 'bg-green-100 text-green-800',
      declined: 'bg-red-100 text-red-800'
    };
    return colors[status] || colors.pending;
  };

  const getUserRole = (role) => {
    const roles = {
      citizen: 'Idea Contributor',
      techie: 'Tech Expert',
      founder: 'Founder',
      investor: 'Investor'
    };
    return roles[role] || role;
  };

  const isIncoming = match.ideaOwnerId === user.id;
  const otherUser = isIncoming ? match.RequesterUser : match.IdeaOwnerUser;
  const idea = match.Idea;

  return (
    <div className="card hover:shadow-lg transition-all duration-300">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold">
            {otherUser?.firstName?.[0]}{otherUser?.lastName?.[0]}
          </div>
          <div>
            <h3 className="font-semibold text-lg text-gray-900">
              {otherUser?.firstName} {otherUser?.lastName}
            </h3>
            <p className="text-sm text-gray-500">
              {getUserRole(otherUser?.role)}
            </p>
          </div>
        </div>
        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(match.status)}`}>
          {match.status.toUpperCase()}
        </span>
      </div>

      {/* Match Type */}
      <div className="flex items-center mb-3">
        <i className="fas fa-handshake text-blue-600 mr-2"></i>
        <span className="text-sm font-medium text-gray-700">
          {isIncoming ? 'Wants to collaborate on your idea' : 'You requested to collaborate'}
        </span>
      </div>

      {/* Idea Info */}
      <div className="bg-gray-50 p-3 rounded-lg mb-4">
        <h4 className="font-medium text-gray-900 mb-1">{idea?.title}</h4>
        <p className="text-sm text-gray-600 line-clamp-2">{idea?.description}</p>
        <div className="flex items-center mt-2 space-x-3 text-xs text-gray-500">
          <span className="capitalize">{idea?.category}</span>
          <span>•</span>
          <span>{formatDate(idea?.createdAt)}</span>
        </div>
      </div>

      {/* Message */}
      {match.message && (
        <div className="bg-blue-50 p-3 rounded-lg mb-4">
          <p className="text-sm text-blue-900">
            <i className="fas fa-quote-left text-blue-600 mr-2"></i>
            {match.message}
          </p>
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
        <div className="flex items-center space-x-1 text-xs text-gray-500">
          <i className="fas fa-clock"></i>
          <span>{formatDate(match.createdAt)}</span>
        </div>

        {/* Action Buttons */}
        {match.status === 'pending' && isIncoming && (
          <div className="flex space-x-2">
            <button
              onClick={() => onDecline(match.id)}
              className="px-3 py-1 text-xs bg-red-100 text-red-700 rounded-md hover:bg-red-200 transition-colors"
            >
              <i className="fas fa-times mr-1"></i>
              Decline
            </button>
            <button
              onClick={() => onAccept(match.id)}
              className="px-3 py-1 text-xs bg-green-100 text-green-700 rounded-md hover:bg-green-200 transition-colors"
            >
              <i className="fas fa-check mr-1"></i>
              Accept
            </button>
          </div>
        )}

        {match.status === 'accepted' && (
          <button className="btn-primary text-xs">
            <i className="fas fa-comments mr-2"></i>
            Start Chat
          </button>
        )}
      </div>
    </div>
  );
};

export default MatchCard;
