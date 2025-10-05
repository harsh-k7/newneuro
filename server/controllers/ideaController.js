const { Idea, User } = require('../models');
const axios = require('axios');

// AI service URL
const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8001';

// Submit new idea
const submitIdea = async (req, res) => {
  try {
    const { title, description, category, status, isPublic, tags } = req.body;

    // Create idea
    const idea = await Idea.create({
      title: title.trim(),
      description: description.trim(),
      category: category || 'other',
      status: status || 'open',
      isPublic: isPublic !== false, // Default to true
      tags: Array.isArray(tags) ? tags : [],
      userId: req.user.id
    });

    // Send to AI service for analysis (non-blocking)
    if (isPublic !== false) {
      analyzeIdeaAsync(idea.id, title, description, category);
    }

    // Return idea with user data
    const ideaWithUser = await Idea.findByPk(idea.id, {
      include: [{
        model: User,
        as: 'User',
        attributes: ['id', 'firstName', 'lastName', 'role']
      }]
    });

    res.status(201).json({
      success: true,
      message: 'Idea submitted successfully',
      ...ideaWithUser.toJSON()
    });
  } catch (error) {
    console.error('Submit idea error:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to submit idea'
    });
  }
};

// Async function to analyze idea with AI service
const analyzeIdeaAsync = async (ideaId, title, description, category) => {
  try {
    const response = await axios.post(`${AI_SERVICE_URL}/analyze`, {
      title,
      description,
      category
    }, {
      timeout: 10000 // 10 second timeout
    });

    const aiAnalysis = response.data;

    // Update idea with AI analysis
    await Idea.update(
      { aiAnalysis },
      { where: { id: ideaId } }
    );

    console.log(`AI analysis completed for idea ${ideaId}`);
  } catch (error) {
    console.error('AI analysis failed for idea', ideaId, ':', error.message);
    // Continue without AI analysis - don't block the user experience
  }
};

// Get ideas with filtering
const getIdeas = async (req, res) => {
  try {
    const { category, status, search, sort, limit = 50 } = req.query;
    
    const filters = {
      category,
      status,
      search,
      sort,
      limit: parseInt(limit)
    };

    const ideas = await Idea.searchIdeas(filters);

    res.json({
      success: true,
      data: ideas,
      count: ideas.length
    });
  } catch (error) {
    console.error('Get ideas error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve ideas'
    });
  }
};

// Get user's own ideas
const getMyIdeas = async (req, res) => {
  try {
    const ideas = await Idea.findAll({
      where: { userId: req.user.id },
      include: [{
        model: User,
        as: 'User',
        attributes: ['id', 'firstName', 'lastName', 'role']
      }],
      order: [['createdAt', 'DESC']]
    });

    res.json({
      success: true,
      data: ideas
    });
  } catch (error) {
    console.error('Get my ideas error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve your ideas'
    });
  }
};

// Get single idea
const getIdea = async (req, res) => {
  try {
    const { id } = req.params;

    const idea = await Idea.findByPk(id, {
      include: [{
        model: User,
        as: 'User',
        attributes: ['id', 'firstName', 'lastName', 'role']
      }]
    });

    if (!idea) {
      return res.status(404).json({
        success: false,
        message: 'Idea not found'
      });
    }

    // Check if user can access private idea
    if (!idea.isPublic && idea.userId !== req.user?.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to private idea'
      });
    }

    res.json({
      success: true,
      data: idea
    });
  } catch (error) {
    console.error('Get idea error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve idea'
    });
  }
};

// Update idea
const updateIdea = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, category, status, isPublic, tags } = req.body;

    const idea = await Idea.findByPk(id);

    if (!idea) {
      return res.status(404).json({
        success: false,
        message: 'Idea not found'
      });
    }

    // Check ownership
    if (idea.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You can only update your own ideas'
      });
    }

    const updateData = {};
    if (title) updateData.title = title.trim();
    if (description) updateData.description = description.trim();
    if (category) updateData.category = category;
    if (status) updateData.status = status;
    if (isPublic !== undefined) updateData.isPublic = isPublic;
    if (Array.isArray(tags)) updateData.tags = tags;

    await idea.update(updateData);

    // Return updated idea with user data
    const updatedIdea = await Idea.findByPk(id, {
      include: [{
        model: User,
        as: 'User',
        attributes: ['id', 'firstName', 'lastName', 'role']
      }]
    });

    res.json({
      success: true,
      message: 'Idea updated successfully',
      data: updatedIdea
    });
  } catch (error) {
    console.error('Update idea error:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to update idea'
    });
  }
};

// Delete idea
const deleteIdea = async (req, res) => {
  try {
    const { id } = req.params;

    const idea = await Idea.findByPk(id);

    if (!idea) {
      return res.status(404).json({
        success: false,
        message: 'Idea not found'
      });
    }

    // Check ownership
    if (idea.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You can only delete your own ideas'
      });
    }

    await idea.destroy();

    res.json({
      success: true,
      message: 'Idea deleted successfully'
    });
  } catch (error) {
    console.error('Delete idea error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete idea'
    });
  }
};

// Get AI suggestions for matching ideas
const getAISuggestions = async (req, res) => {
  try {
    const userRole = req.user.role;
    
    // Get ideas based on user role preferences
    let suggestions;
    
    switch (userRole) {
      case 'investor':
        // Investors prefer high-impact, feasible ideas
        suggestions = await Idea.searchIdeas({
          sort: 'impact',
          limit: 10
        });
        break;
      case 'techie':
      case 'founder':
        // Techies and founders prefer feasible, open ideas
        suggestions = await Idea.searchIdeas({
          status: 'open',
          sort: 'feasibility',
          limit: 10
        });
        break;
      default:
        // Citizens see trending ideas
        suggestions = await Idea.searchIdeas({
          sort: 'newest',
          limit: 10
        });
    }

    res.json({
      success: true,
      data: suggestions,
      message: `Ideas recommended for ${userRole}s`
    });
  } catch (error) {
    console.error('Get AI suggestions error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get AI suggestions'
    });
  }
};

module.exports = {
  submitIdea,
  getIdeas,
  getMyIdeas,
  getIdea,
  updateIdea,
  deleteIdea,
  getAISuggestions
};
