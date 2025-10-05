const sequelize = require('../config/database');
const User = require('./User');
const Idea = require('./Idea');
const Match = require('./Match');

// Define associations
User.hasMany(Idea, { foreignKey: 'userId', as: 'ideas' });
Idea.belongsTo(User, { foreignKey: 'userId', as: 'User' });

User.hasMany(Match, { foreignKey: 'requesterId', as: 'sentMatches' });
User.hasMany(Match, { foreignKey: 'ideaOwnerId', as: 'receivedMatches' });

Match.belongsTo(User, { foreignKey: 'requesterId', as: 'RequesterUser' });
Match.belongsTo(User, { foreignKey: 'ideaOwnerId', as: 'IdeaOwnerUser' });

Idea.hasMany(Match, { foreignKey: 'ideaId', as: 'matches' });
Match.belongsTo(Idea, { foreignKey: 'ideaId', as: 'Idea' });

module.exports = {
  sequelize,
  User,
  Idea,
  Match
};
