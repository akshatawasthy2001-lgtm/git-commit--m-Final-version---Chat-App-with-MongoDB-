const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema(
  {
    user: {
      type: String,
      required: false // Not required because system messages don’t have a user
    },
    msg: {
      type: String,
      required: true
    },
    room: {
      type: String,
      required: true
    },
    time: {
      type: String,
      required: true
    },
    system: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true // Automatically adds createdAt & updatedAt
  }
);

module.exports = mongoose.model('Message', messageSchema);