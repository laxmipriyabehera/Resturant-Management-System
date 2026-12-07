
const mongoose = require("mongoose");

const customerSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  phone: {
    type: String,
    trim: true
  },
  email: String,
  address: String,
  totalOrders: {
    type: Number,
    default: 0
  }
}, { timestamps: true });

module.exports = mongoose.model("Customer", customerSchema);
