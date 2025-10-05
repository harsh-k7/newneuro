const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Match = sequelize.define('Match', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  status: {
    type: DataTypes.ENUM('pending', 'accepted', 'declined'),
    allowNull: false,
    defaultValue: 'pending'
  },
  message: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  requesterId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'Users',
      key: 'id'
    },
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE'
  },
  ideaOwnerId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'Users',
      key: 'id'
    },
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE'
  },
  ideaId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'Ideas',
      key: 'id'
    },
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE'
  }
}, {
  indexes: [
    {
      fields: ['requesterId']
    },
    {
      fields: ['ideaOwnerId']
    },
    {
      fields: ['ideaId']
    },
    {
      fields: ['status']
    },
    {
      unique: true,
      fields: ['requesterId', 'ideaId']
    }
  ]
});

// Static method to find user matches
Match.findUserMatches = async function(userId) {
  const { Op } = require('sequelize');
  const { User, Idea } = require('./index');
  
  return await this.findAll({
    where: {
      [Op.or]: [
        { requesterId: userId },
        { ideaOwnerId: userId }
      ]
    },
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
    ],
    order: [['createdAt', 'DESC']]
  });
};

// Instance method to check if users can chat
Match.prototype.canChat = function() {
  return this.status === 'accepted';
};

module.exports = Match;
