const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Idea = sequelize.define('Idea', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: true,
      len: [5, 100]
    }
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false,
    validate: {
      notEmpty: true,
      len: [50, 2000]
    }
  },
  category: {
    type: DataTypes.ENUM('technology', 'environment', 'education', 'healthcare', 'finance', 'social', 'entertainment', 'other'),
    allowNull: false,
    defaultValue: 'other'
  },
  status: {
    type: DataTypes.ENUM('open', 'in_progress', 'completed', 'private'),
    allowNull: false,
    defaultValue: 'open'
  },
  isPublic: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  tags: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  aiAnalysis: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: null
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'Users',
      key: 'id'
    },
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE'
  }
}, {
  indexes: [
    {
      fields: ['userId']
    },
    {
      fields: ['category']
    },
    {
      fields: ['status']
    },
    {
      fields: ['isPublic']
    },
    {
      fields: ['createdAt']
    }
  ]
});

// Instance method to get match count
Idea.prototype.getMatchCount = async function() {
  const { Match } = require('./index');
  return await Match.count({ where: { ideaId: this.id } });
};

// Static method to search ideas
Idea.searchIdeas = async function(filters = {}) {
  const { Op } = require('sequelize');
  const { User } = require('./index');
  
  const where = { isPublic: true };
  const order = [];

  // Apply filters
  if (filters.category) {
    where.category = filters.category;
  }

  if (filters.status) {
    where.status = filters.status;
  }

  if (filters.search) {
    where[Op.or] = [
      { title: { [Op.iLike]: `%${filters.search}%` } },
      { description: { [Op.iLike]: `%${filters.search}%` } }
    ];
  }

  // Apply sorting
  switch (filters.sort) {
    case 'oldest':
      order.push(['createdAt', 'ASC']);
      break;
    case 'impact':
      order.push([sequelize.literal("(ai_analysis->>'impactScore')::float"), 'DESC NULLS LAST']);
      break;
    case 'feasibility':
      order.push([sequelize.literal("(ai_analysis->>'feasibilityScore')::float"), 'DESC NULLS LAST']);
      break;
    default:
      order.push(['createdAt', 'DESC']);
  }

  return await this.findAll({
    where,
    include: [{
      model: User,
      as: 'User',
      attributes: ['id', 'firstName', 'lastName', 'role']
    }],
    order,
    limit: filters.limit || 50
  });
};

module.exports = Idea;
