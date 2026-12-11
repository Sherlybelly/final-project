const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  username: {
    name: String,
    favoriteFood: String,
    isStudent: Boolean,
  },
});

module.exports = mongoose.model('Users', userSchema);