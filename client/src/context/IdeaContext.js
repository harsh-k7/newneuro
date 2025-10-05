import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const IdeaContext = createContext();

export const useIdea = () => {
  const context = useContext(IdeaContext);
  if (!context) {
    throw new Error('useIdea must be used within an IdeaProvider');
  }
  return context;
};

export const IdeaProvider = ({ children }) => {
  const [ideas, setIdeas] = useState([]);
  const [myIdeas, setMyIdeas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    category: '',
    status: '',
    search: ''
  });

  const fetchIdeas = async (queryParams = {}) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        ...filters,
        ...queryParams
      });
      const response = await axios.get(`/ideas?${params}`);
      setIdeas(response.data);
    } catch (error) {
      console.error('Failed to fetch ideas:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMyIdeas = async () => {
    try {
      const response = await axios.get('/ideas/my-ideas');
      setMyIdeas(response.data);
    } catch (error) {
      console.error('Failed to fetch my ideas:', error);
    }
  };

  const submitIdea = async (ideaData) => {
    try {
      const response = await axios.post('/ideas', ideaData);
      setMyIdeas(prev => [response.data, ...prev]);
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to submit idea'
      };
    }
  };

  const updateIdea = async (ideaId, updateData) => {
    try {
      const response = await axios.put(`/ideas/${ideaId}`, updateData);
      setMyIdeas(prev => 
        prev.map(idea => idea.id === ideaId ? response.data : idea)
      );
      setIdeas(prev => 
        prev.map(idea => idea.id === ideaId ? response.data : idea)
      );
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to update idea'
      };
    }
  };

  const deleteIdea = async (ideaId) => {
    try {
      await axios.delete(`/ideas/${ideaId}`);
      setMyIdeas(prev => prev.filter(idea => idea.id !== ideaId));
      setIdeas(prev => prev.filter(idea => idea.id !== ideaId));
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to delete idea'
      };
    }
  };

  useEffect(() => {
    fetchIdeas();
  }, [filters]);

  const value = {
    ideas,
    myIdeas,
    loading,
    filters,
    setFilters,
    fetchIdeas,
    fetchMyIdeas,
    submitIdea,
    updateIdea,
    deleteIdea
  };

  return (
    <IdeaContext.Provider value={value}>
      {children}
    </IdeaContext.Provider>
  );
};
