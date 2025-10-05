const { DataTypes } = require('sequelize');
const bcrypt = require('bcryptjs');
const sequelize = require('../config/database');

const User = sequelize.define('User', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  firstName: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: true,
      len: [2, 50]
    }
  },
  lastName: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: true,
      len: [2, 50]
    }
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    validate: {
      isEmail: true
    }
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      len: [6, 100]
    }
  },
  role: {
    type: DataTypes.ENUM('citizen', 'techie', 'founder', 'investor'),
    allowNull: false,
    defaultValue: 'citizen'
  },
  bio: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  lastLogin: {
    type: DataTypes.DATE,
    allowNull: true
  }
}, {
  hooks: {
    beforeCreate: async (user) => {
      if (user.password) {
        const salt = await bcrypt.genSalt(12);
        user.password = await bcrypt.hash(user.password, salt);
      }
    },
    beforeUpdate: async (user) => {
      if (user.changed('password')) {
        const salt = await bcrypt.genSalt(12);
        user.password = await bcrypt.hash(user.password, salt);
      }
    }
  },
  defaultScope: {
    attributes: { exclude: ['password'] }
  },
  scopes: {
    withPassword: {
      attributes: {}
    }
  }
});

// Instance method to check password
User.prototype.comparePassword = async function(password) {
  return await bcrypt.compare(password, this.password);
};

// Instance method to get user stats
User.prototype.getStats = async function() {
  const { Idea, Match } = require('./index');
  
  const [totalIdeas, totalMatches, acceptedMatches] = await Promise.all([
    Idea.count({ where: { userId: this.id } }),
    Match.count({ 
      where: { 
        $or: [
          { requesterId: this.id },
          { ideaOwnerId: this.id }
        ]
      }
    }),
    Match.count({ 
      where: { 
        status: 'accepted',
        $or: [
          { requesterId: this.id },
          { ideaOwnerId: this.id }
        ]
      }
    })
  ]);

  return {
    totalIdeas,
    totalMatches,
    acceptedMatches,
    pendingMatches: totalMatches - acceptedMatches,
    joinedDate: this.createdAt
  };
};

module.exports = User;
