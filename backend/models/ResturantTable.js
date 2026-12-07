
const mongoose = require("mongoose");

const tableSchema = new mongoose.Schema({
  tableNumber: {
    type: String,
    required: true,
    unique: true
  },
  capacity: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    enum: ["available", "occupied", "reserved"],
    default: "available"
  },
  location: String
}, { timestamps: true });

module.exports = mongoose.model("RestaurantTable", tableSchema);
