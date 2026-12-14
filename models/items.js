const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['review', 'suggestion'],
    required: true
  },

  showId: {
    type: Number,
    required: function () {
      return this.type === 'review';
    }
  },

  showTitle: {
    type: String,
    required: true,
    trim: true
  },

  rating: {
    type: Number,
    min: 1,
    max: 5,
    required: function () {
      return this.type === 'review';
    }
  },

  comment: {
    type: String,
    required: function () {
      return this.type === 'review';
    },
    trim: true,
    maxlength: 1000
  },

  reason: {
    type: String,
    required: function () {
      return this.type === 'suggestion';
    },
    trim: true,
    maxlength: 500
  },

  genre: {
    type: String
  },

  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('items', itemSchema);