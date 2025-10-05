const { Match, User, Idea } = require('../models');
const { Op } = require('sequelize');

// Create a new match request
const createMatch = async (req, res) => {
  try {
    const { ideaId, message } = req.body;
    const requesterId = req.user.id;

    // Get the idea to find the owner
    const idea = await Idea.findByPk(ideaId);
    
    if (!idea) {
      return res.status(404).json({
        success: false,
        message: 'Idea not found'
      });
    }

    // Check if idea is public
    if (!idea.isPublic) {
      return res.status(403).json({
        success: false,
        message: 'Cannot request match for private idea'
      });
    }

    // Prevent users from matching with their own ideas
    if (idea.userId === requesterId) {
      return res.status(400).json({
        success: false,
        message: 'Cannot request match for your own idea'
      });
    }

    // Check if match already exists
    const existingMatch = await Match.findOne({
      where: {
        requesterId,
        ideaId
      }
    });

    if (existingMatch) {
      return res.status(400).json({
        success: false,
        message: 'Match request already sent for this idea'
      });
    }

    // Create the match
    const match = await Match.create({
      requesterId,
      ideaOwnerId: idea.userId,
      ideaId,
      message: message?.trim() || null,
      status: 'pending'
    });

    // Return match with related data
    const matchWithData = await Match.findByPk(match.id, {
      include: [
        {
          model: User,
          as: 'RequesterUser',
          attributes: ['id', 'firstName', 'lastName', 'role']
        },
        {
          model: User,
          as: 'IdeaOwnerUser',
          attributes: ['id', 'firstName', 'lastName', 'role']
        },
        {
          model: Idea,
          as: 'Idea',
          attributes: ['id', 'title', 'description', 'category', 'createdAt']
        }
      ]
    });

    res.status(201).json({
      success: true,
      message: 'Match request sent successfully',
      data: matchWithData
    });
  } catch (error) {
    console.error('Create match error:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to create match request'
    });
  }
};

// Get user's matches (sent and received)
const getMyMatches = async (req, res) => {
  try {
    const matches = await Match.findUserMatches(req.user.id);

    res.json({
      success: true,
      data: matches
    });
  } catch (error) {
    console.error('Get my matches error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve matches'
    });
  }
};

// Get matches for a specific idea (owner only)
const getIdeaMatches = async (req, res) => {
  try {
    const { ideaId } = req.params;

    // Verify idea ownership
    const idea = await Idea.findByPk(ideaId);
    
    if (!idea) {
      return res.status(404).json({
        success: false,
        message: 'Idea not found'
      });
    }

    if (idea.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You can only view matches for your own ideas'
      });
    }

    const matches = await Match.findAll({
      where: { ideaId },
      include: [
        {
          model: User,
          as: 'RequesterUser',
          attributes: ['id', 'firstName', 'lastName', 'role', 'bio']
        },
        {
          model: Idea,
          as: 'Idea',
          attributes: ['id', 'title', 'description', 'category']
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json({
      success: true,
      data: matches
    });
  } catch (error) {
    console.error('Get idea matches error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve idea matches'
    });
  }
};

// Update match status (accept/decline)
const updateMatchStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['accepted', 'declined'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be either "accepted" or "declined"'
      });
    }

    const match = await Match.findByPk(id, {
      include: [
        {
          model: User,
          as: 'RequesterUser',
          attributes: ['id', 'firstName', 'lastName', 'role']
        },
        {
          model: User,
          as: 'IdeaOwnerUser',
          attributes: ['id', 'firstName', 'lastName', 'role']
        },
        {
          model: Idea,
          as: 'Idea',
          attributes: ['id', 'title', 'description', 'category']
        }
      ]
    });

    if (!match) {
      return res.status(404).json({
        success: false,
        message: 'Match not found'
      });
    }

    // Only idea owner can update match status
    if (match.ideaOwnerId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Only the idea owner can accept or decline matches'
      });
    }

    // Can only update pending matches
    if (match.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Can only update pending matches'
      });
    }

    await match.update({ status });

    res.json({
      success: true,
      message: `Match ${status} successfully`,
      data: match
    });
  } catch (error) {
    console.error('Update match status error:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to update match status'
    });
  }
};

// Get single match details
const getMatch = async (req, res) => {
  try {
    const { id } = req.params;

    const match = await Match.findByPk(id, {
      include: [
        {
          model: User,
          as: 'RequesterUser',
          attributes: ['id', 'firstName', 'lastName', 'role', 'bio']
        },
        {
          model: User,
          as: 'IdeaOwnerUser',
          attributes: ['id', 'firstName', 'lastName', 'role', 'bio']
        },
        {
          model: Idea,
          as: 'Idea',
          attributes: ['id', 'title', 'description', 'category', 'createdAt']
        }
      ]
    });

    if (!match) {
      return res.status(404).json({
        success: false,
        message: 'Match not found'
      });
    }

    // Check if user is part of this match
    if (match.requesterId !== req.user.id && match.ideaOwnerId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to this match'
      });
    }

    res.json({
      success: true,
      data: match
    });
  } catch (error) {
    console.error('Get match error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve match'
    });
  }
};

// Delete/cancel match request
const deleteMatch = async (req, res) => {
  try {
    const { id } = req.params;

    const match = await Match.findByPk(id);

    if (!match) {
      return res.status(404).json({
        success: false,
        message: 'Match not found'
      });
    }

    // Only requester can cancel their own request
    if (match.requesterId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You can only cancel your own match requests'
      });
    }

    // Can only delete pending matches
    if (match.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Can only cancel pending match requests'
      });
    }

    await match.destroy();

    res.json({
      success: true,
      message: 'Match request cancelled successfully'
    });
  } catch (error) {
    console.error('Delete match error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to cancel match request'
    });
  }
};

// Get match statistics
const getMatchStats = async (req, res) => {
  try {
    const userId = req.user.id;

    const stats = await Promise.all([
      // Total sent matches
      Match.count({
        where: { requesterId: userId }
      }),
      // Total received matches
      Match.count({
        where: { ideaOwnerId: userId }
      }),
      // Accepted matches (both sent and received)
      Match.count({
        where: {
          status: 'accepted',
          [Op.or]: [
            { requesterId: userId },
            { ideaOwnerId: userId }
          ]
        }
      }),
      // Pending matches received
      Match.count({
        where: {
          ideaOwnerId: userId,
          status: 'pending'
        }
      })
    ]);

    res.json({
      success: true,
      sentMatches: stats[0],
      receivedMatches: stats[1],
      acceptedMatches: stats[2],
      pendingMatches: stats[3],
      totalMatches: stats[0] + stats[1]
    });
  } catch (error) {
    console.error('Get match stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get match statistics'
    });
  }
};

module.exports = {
  createMatch,
  getMyMatches,
  getIdeaMatches,
  updateMatchStatus,
  getMatch,
  deleteMatch,
  getMatchStats
};
