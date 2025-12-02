const User = require('./User');
const Post = require('./Post');

module.exports = {
  User,
  Post,
  initializeModels: async () => {
    const sequelize = require('../config/database');
    await sequelize.sync({ alter: false });
  }
};
