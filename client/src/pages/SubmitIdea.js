import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useIdea } from '../context/IdeaContext';

const SubmitIdea = () => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'technology',
    status: 'open',
    isPublic: true,
    tags: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const { submitIdea } = useIdea();
  const navigate = useNavigate();

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Basic validation
    if (!formData.title.trim() || !formData.description.trim()) {
      setError('Title and description are required');
      setLoading(false);
      return;
    }

    if (formData.description.length < 50) {
      setError('Description must be at least 50 characters long');
      setLoading(false);
      return;
    }

    // Prepare submission data
    const submissionData = {
      ...formData,
      tags: formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag)
    };

    const result = await submitIdea(submissionData);

    if (result.success) {
      setSuccess(true);
      setTimeout(() => {
        navigate('/dashboard');
      }, 2000);
    } else {
      setError(result.error);
    }

    setLoading(false);
  };

  const categories = [
    { value: 'technology', label: 'Technology & Software', icon: 'fas fa-laptop-code' },
    { value: 'environment', label: 'Environment & Sustainability', icon: 'fas fa-leaf' },
    { value: 'education', label: 'Education & Learning', icon: 'fas fa-graduation-cap' },
    { value: 'healthcare', label: 'Healthcare & Wellness', icon: 'fas fa-heartbeat' },
    { value: 'finance', label: 'Finance & Fintech', icon: 'fas fa-coins' },
    { value: 'social', label: 'Social Impact', icon: 'fas fa-users' },
    { value: 'entertainment', label: 'Entertainment & Media', icon: 'fas fa-film' },
    { value: 'other', label: 'Other', icon: 'fas fa-lightbulb' }
  ];

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <div className="bg-white rounded-lg shadow-sm p-8 text-center">
            <div className="w-16 h-16 mx-auto mb-4 bg-green-100 rounded-full flex items-center justify-center">
              <i className="fas fa-check text-green-600 text-2xl"></i>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Idea Submitted Successfully!
            </h2>
            <p className="text-gray-600 mb-6">
              Your idea is now being processed by our AI system. You'll receive analysis results shortly.
            </p>
            <div className="animate-pulse">
              <p className="text-blue-600 font-medium">
                Redirecting to your dashboard...
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Share Your Innovative Idea
          </h1>
          <p className="text-gray-600 text-lg">
            Transform your vision into reality by connecting with the right people
          </p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-sm p-8">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
              <div className="flex">
                <i className="fas fa-exclamation-circle mr-3 mt-1"></i>
                <span>{error}</span>
              </div>
            </div>
          )}

          {/* Basic Information */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              <i className="fas fa-lightbulb text-yellow-500 mr-2"></i>
              Basic Information
            </h3>

            <div className="space-y-4">
              <div>
                <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                  Idea Title *
                </label>
                <input
                  id="title"
                  name="title"
                  type="text"
                  required
                  value={formData.title}
                  onChange={handleInputChange}
                  className="form-input"
                  placeholder="Enter a compelling title for your idea..."
                  maxLength="100"
                />
                <p className="text-xs text-gray-500 mt-1">
                  {formData.title.length}/100 characters
                </p>
              </div>

              <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                  Detailed Description *
                </label>
                <textarea
                  id="description"
                  name="description"
                  required
                  rows={6}
                  value={formData.description}
                  onChange={handleInputChange}
                  className="form-input"
                  placeholder="Describe your idea in detail. What problem does it solve? How does it work? What makes it unique?"
                  maxLength="2000"
                />
                <p className="text-xs text-gray-500 mt-1">
                  {formData.description.length}/2000 characters (minimum 50)
                </p>
              </div>
            </div>
          </div>

          {/* Category Selection */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              <i className="fas fa-tags text-blue-500 mr-2"></i>
              Category
            </h3>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {categories.map((category) => (
                <label
                  key={category.value}
                  className={`relative cursor-pointer p-4 rounded-lg border-2 transition-all text-center ${
                    formData.category === category.value
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="category"
                    value={category.value}
                    checked={formData.category === category.value}
                    onChange={handleInputChange}
                    className="sr-only"
                  />
                  <i className={`${category.icon} text-2xl mb-2 ${
                    formData.category === category.value ? 'text-blue-600' : 'text-gray-400'
                  }`}></i>
                  <div className={`text-sm font-medium ${
                    formData.category === category.value ? 'text-blue-900' : 'text-gray-700'
                  }`}>
                    {category.label}
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Additional Details */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              <i className="fas fa-cog text-purple-500 mr-2"></i>
              Additional Details
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-2">
                  Project Status
                </label>
                <select
                  id="status"
                  name="status"
                  value={formData.status}
                  onChange={handleInputChange}
                  className="form-input"
                >
                  <option value="open">Open for Collaboration</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
              </div>

              <div>
                <label htmlFor="tags" className="block text-sm font-medium text-gray-700 mb-2">
                  Tags (Optional)
                </label>
                <input
                  id="tags"
                  name="tags"
                  type="text"
                  value={formData.tags}
                  onChange={handleInputChange}
                  className="form-input"
                  placeholder="AI, mobile app, sustainability (comma-separated)"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Add relevant keywords separated by commas
                </p>
              </div>
            </div>
          </div>

          {/* Privacy Settings */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              <i className="fas fa-shield-alt text-green-500 mr-2"></i>
              Privacy Settings
            </h3>

            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="flex items-start">
                <input
                  id="isPublic"
                  name="isPublic"
                  type="checkbox"
                  checked={formData.isPublic}
                  onChange={handleInputChange}
                  className="mt-1 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <div className="ml-3">
                  <label htmlFor="isPublic" className="text-sm font-medium text-gray-700">
                    Make this idea public
                  </label>
                  <p className="text-xs text-gray-600 mt-1">
                    {formData.isPublic 
                      ? 'Your idea will be visible to all users and available for collaboration requests.'
                      : 'Your idea will be private and only visible to you until you decide to make it public.'
                    }
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="btn-secondary px-8 py-3"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="btn-primary px-8 py-3 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Processing...
                </div>
              ) : (
                <>
                  <i className="fas fa-paper-plane mr-2"></i>
                  Submit Idea
                </>
              )}
            </button>
          </div>
        </form>

        {/* AI Analysis Info */}
        <div className="mt-8 bg-purple-50 border border-purple-200 rounded-lg p-6">
          <div className="flex items-start">
            <i className="fas fa-brain text-purple-600 text-2xl mr-4 mt-1"></i>
            <div>
              <h4 className="text-lg font-semibold text-purple-900 mb-2">
                AI-Powered Analysis
              </h4>
              <p className="text-purple-800 mb-3">
                Once submitted, our AI will analyze your idea and provide:
              </p>
              <ul className="text-sm text-purple-700 space-y-1">
                <li>• Impact and feasibility scoring</li>
                <li>• Automatic categorization and keyword extraction</li>
                <li>• Matching with relevant collaborators</li>
                <li>• Market potential assessment</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SubmitIdea;
