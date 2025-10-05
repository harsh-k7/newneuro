import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Register = () => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'citizen',
    bio: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Validate passwords match
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    // Validate password length
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long');
      setLoading(false);
      return;
    }

    const { confirmPassword, ...registrationData } = formData;
    const result = await register(registrationData);
    
    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.error);
    }
    
    setLoading(false);
  };

  const roles = [
    {
      value: 'citizen',
      label: 'Citizen/Innovator',
      description: 'Share ideas and connect with builders',
      icon: 'fas fa-lightbulb'
    },
    {
      value: 'techie',
      label: 'Techie/Developer',
      description: 'Build solutions and join projects',
      icon: 'fas fa-code'
    },
    {
      value: 'founder',
      label: 'Founder/Entrepreneur',
      description: 'Lead projects and build startups',
      icon: 'fas fa-rocket'
    },
    {
      value: 'investor',
      label: 'Investor/Funder',
      description: 'Fund promising ideas and projects',
      icon: 'fas fa-chart-line'
    }
  ];

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 gradient-bg">
      <div className="max-w-2xl w-full space-y-8">
        <div className="glassmorphism rounded-xl p-8">
          <div className="text-center">
            <div className="gradient-bg text-white font-bold text-3xl px-4 py-2 rounded-lg inline-block mb-4">
              Neuroo
            </div>
            <h2 className="text-3xl font-extrabold text-white mb-2">
              Join the Innovation
            </h2>
            <p className="text-blue-100">
              Create your account and start building the future
            </p>
          </div>

          <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
            {error && (
              <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative">
                <i className="fas fa-exclamation-circle mr-2"></i>
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="firstName" className="text-white font-medium">
                  First Name
                </label>
                <input
                  id="firstName"
                  name="firstName"
                  type="text"
                  required
                  value={formData.firstName}
                  onChange={handleInputChange}
                  className="form-input mt-1"
                  placeholder="First name"
                />
              </div>

              <div>
                <label htmlFor="lastName" className="text-white font-medium">
                  Last Name
                </label>
                <input
                  id="lastName"
                  name="lastName"
                  type="text"
                  required
                  value={formData.lastName}
                  onChange={handleInputChange}
                  className="form-input mt-1"
                  placeholder="Last name"
                />
              </div>
            </div>

            <div>
              <label htmlFor="email" className="text-white font-medium">
                Email Address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={formData.email}
                onChange={handleInputChange}
                className="form-input mt-1"
                placeholder="Enter your email"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="password" className="text-white font-medium">
                  Password
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  value={formData.password}
                  onChange={handleInputChange}
                  className="form-input mt-1"
                  placeholder="Password (6+ characters)"
                />
              </div>

              <div>
                <label htmlFor="confirmPassword" className="text-white font-medium">
                  Confirm Password
                </label>
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  required
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  className="form-input mt-1"
                  placeholder="Confirm password"
                />
              </div>
            </div>

            <div>
              <label className="text-white font-medium mb-3 block">
                Choose Your Role
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {roles.map((role) => (
                  <label
                    key={role.value}
                    className={`relative cursor-pointer p-3 rounded-lg border-2 transition-all ${
                      formData.role === role.value
                        ? 'border-yellow-400 bg-yellow-400 bg-opacity-20'
                        : 'border-white border-opacity-30 hover:border-opacity-50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="role"
                      value={role.value}
                      checked={formData.role === role.value}
                      onChange={handleInputChange}
                      className="sr-only"
                    />
                    <div className="flex items-center space-x-3">
                      <i className={`${role.icon} text-xl text-white`}></i>
                      <div>
                        <div className="font-medium text-white">{role.label}</div>
                        <div className="text-sm text-blue-100">{role.description}</div>
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="bio" className="text-white font-medium">
                Bio (Optional)
              </label>
              <textarea
                id="bio"
                name="bio"
                rows={3}
                value={formData.bio}
                onChange={handleInputChange}
                className="form-input mt-1"
                placeholder="Tell us a bit about yourself..."
              />
            </div>

            <div>
              <button
                type="submit"
                disabled={loading}
                className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-md text-gray-900 bg-yellow-400 hover:bg-yellow-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-gray-900 mr-2"></div>
                    Creating account...
                  </div>
                ) : (
                  <>
                    <i className="fas fa-user-plus mr-2"></i>
                    Create Account
                  </>
                )}
              </button>
            </div>

            <div className="text-center">
              <p className="text-blue-100">
                Already have an account?{' '}
                <Link
                  to="/login"
                  className="font-medium text-yellow-300 hover:text-yellow-200"
                >
                  Sign in here
                </Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Register;
