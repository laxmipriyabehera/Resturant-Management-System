const mongoose = require("mongoose");

const settingsSchema = new mongoose.Schema(
  {
    restaurantName: {
      type: String,
      required: true,
      trim: true
    },
    address: {
      type: String,
      default: ""
    },
    phone: {
      type: String,
      default: ""
    },
    email: {
      type: String,
      default: ""
    },
    currency: {
      type: String,
      default: "INR"
    },
    taxPercentage: {
      type: Number,
      default: 5,
      min: 0,
      max: 100
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Settings", settingsSchema);