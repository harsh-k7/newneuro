import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Home = () => {
  const { user } = useAuth();

  const features = [
    {
      icon: 'fas fa-lightbulb',
      title: 'Share Your Ideas',
      description: 'Submit innovative ideas through text, voice, or video and get instant feedback from our AI analysis.',
      color: 'from-yellow-400 to-orange-500'
    },
    {
      icon: 'fas fa-users',
      title: 'Find Collaborators',
      description: 'Connect with founders, techies, and investors who can help bring your ideas to life.',
      color: 'from-blue-400 to-cyan-500'
    },
    {
      icon: 'fas fa-rocket',
      title: 'Build Startups',
      description: 'Transform promising ideas into successful startups with the right team and funding.',
      color: 'from-purple-400 to-pink-500'
    },
    {
      icon: 'fas fa-chart-line',
      title: 'Track Progress',
      description: 'Monitor your ideas\' development with comprehensive analytics and progress tracking.',
      color: 'from-green-400 to-teal-500'
    }
  ];

  const stats = [
    { label: 'Ideas Submitted', value: '10,000+', icon: 'fas fa-lightbulb' },
    { label: 'Active Users', value: '5,000+', icon: 'fas fa-users' },
    { label: 'Successful Matches', value: '1,200+', icon: 'fas fa-handshake' },
    { label: 'Startups Launched', value: '150+', icon: 'fas fa-rocket' }
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="gradient-bg text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6 fade-in-up">
              Turn Ideas Into
              <span className="block text-yellow-300">Successful Startups</span>
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-blue-100 max-w-3xl mx-auto fade-in-up">
              Join the world's first People-to-Startup platform where innovative ideas meet passionate builders, creators, and investors.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center fade-in-up">
              {user ? (
                <>
                  <Link
                    to="/submit-idea"
                    className="bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-bold py-3 px-8 rounded-lg text-lg transition-all duration-300 transform hover:scale-105"
                  >
                    <i className="fas fa-lightbulb mr-2"></i>
                    Submit Your Idea
                  </Link>
                  <Link
                    to="/explore"
                    className="bg-white bg-opacity-20 hover:bg-opacity-30 text-white font-bold py-3 px-8 rounded-lg text-lg transition-all duration-300 backdrop-blur-sm border border-white border-opacity-30"
                  >
                    <i className="fas fa-search mr-2"></i>
                    Explore Ideas
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    to="/register"
                    className="bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-bold py-3 px-8 rounded-lg text-lg transition-all duration-300 transform hover:scale-105"
                  >
                    Get Started Free
                  </Link>
                  <Link
                    to="/explore"
                    className="bg-white bg-opacity-20 hover:bg-opacity-30 text-white font-bold py-3 px-8 rounded-lg text-lg transition-all duration-300 backdrop-blur-sm border border-white border-opacity-30"
                  >
                    Explore Platform
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center fade-in-up">
                <div className="text-3xl md:text-4xl font-bold text-blue-600 mb-2">
                  {stat.value}
                </div>
                <div className="text-gray-600 font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              How Neuroo Works
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Our AI-powered platform connects innovative minds with the resources they need to succeed
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="card text-center hover:shadow-lg transition-all duration-300 fade-in-up">
                <div className={`w-16 h-16 mx-auto mb-4 bg-gradient-to-r ${feature.color} rounded-full flex items-center justify-center`}>
                  <i className={`${feature.icon} text-white text-2xl`}></i>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">
                  {feature.title}
                </h3>
                <p className="text-gray-600">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* User Types Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Built For Everyone
            </h2>
            <p className="text-xl text-gray-600">
              Whether you're an innovator, builder, or investor - there's a place for you
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                title: 'Citizens & Innovators',
                description: 'Share your groundbreaking ideas and connect with people who can make them reality',
                icon: 'fas fa-lightbulb',
                color: 'from-yellow-400 to-orange-500'
              },
              {
                title: 'Techies & Founders',
                description: 'Discover promising ideas worth building and collaborate with innovative minds',
                icon: 'fas fa-code',
                color: 'from-blue-400 to-cyan-500'
              },
              {
                title: 'Investors & Funders',
                description: 'Find and fund the next big thing with AI-powered recommendations',
                icon: 'fas fa-chart-line',
                color: 'from-green-400 to-teal-500'
              }
            ].map((type, index) => (
              <div key={index} className="card text-center hover:shadow-lg transition-all duration-300 fade-in-up">
                <div className={`w-20 h-20 mx-auto mb-6 bg-gradient-to-r ${type.color} rounded-full flex items-center justify-center`}>
                  <i className={`${type.icon} text-white text-3xl`}></i>
                </div>
                <h3 className="text-2xl font-semibold text-gray-900 mb-4">
                  {type.title}
                </h3>
                <p className="text-gray-600 text-lg">
                  {type.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="gradient-bg text-white py-20">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            Ready to Transform Your Ideas?
          </h2>
          <p className="text-xl mb-8 text-blue-100">
            Join thousands of innovators, builders, and investors who are already making their mark
          </p>
          {!user && (
            <Link
              to="/register"
              className="bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-bold py-4 px-10 rounded-lg text-xl transition-all duration-300 transform hover:scale-105 inline-flex items-center"
            >
              <i className="fas fa-rocket mr-3"></i>
              Start Your Journey
            </Link>
          )}
        </div>
      </section>
    </div>
  );
};

export default Home;
