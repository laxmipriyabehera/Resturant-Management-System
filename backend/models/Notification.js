const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },

  message: {
    type: String,
    required: true,
    trim: true
  },

  type: {
    type: String,
    enum: [
      "order",
      "cancel",
      "payment",
      "status",
      "customer"
    ],
    required: true
  },

  relatedId: {
    type: mongoose.Schema.Types.ObjectId
  },

  isRead: {
    type: Boolean,
    default: false
  }

}, { timestamps: true });

module.exports = mongoose.model(
  "Notification",
  notificationSchema
);