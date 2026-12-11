const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema({
    content: String,
    completed: Boolean,
  },
);

module.exports = mongoose.model('items', itemSchema);