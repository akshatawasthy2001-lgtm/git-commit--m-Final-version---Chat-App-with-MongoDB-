const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema(
  {
    user: {
      type: String,
      required: false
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
    timestamps: true
  }
);

module.exports = mongoose.model('Message', messageSchema);