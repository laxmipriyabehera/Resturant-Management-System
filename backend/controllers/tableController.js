const RestaurantTable = require("../models/RestaurantTable");

// Get All Tables
exports.getTables = async (req, res) => {
  try {
    const tables = await RestaurantTable.find().sort({
      tableNumber: 1
    });

    res.status(200).json({
      success: true,
      count: tables.length,
      tables
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get Single Table
exports.getTableById = async (req, res) => {
  try {
    const table = await RestaurantTable.findById(req.params.id);

    if (!table) {
      return res.status(404).json({
        success: false,
        message: "Table not found"
      });
    }

    res.status(200).json({
      success: true,
      table
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Create Table
exports.createTable = async (req, res) => {
  try {
    const { tableNumber, capacity, status, location } = req.body;

    if (!tableNumber || !capacity) {
      return res.status(400).json({
        success: false,
        message: "Table number and capacity are required"
      });
    }

    const table = await RestaurantTable.create({
      tableNumber,
      capacity,
      status,
      location
    });

    res.status(201).json({
      success: true,
      message: "Table created successfully",
      table
    });
  } catch (error) {
    res.status(error.code === 11000 ? 409 : 500).json({
      success: false,
      message:
        error.code === 11000
          ? "Table number already exists"
          : error.message
    });
  }
};

// Update Table
exports.updateTable = async (req, res) => {
  try {
    const table = await RestaurantTable.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    if (!table) {
      return res.status(404).json({
        success: false,
        message: "Table not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Table updated successfully",
      table
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Delete Table
exports.deleteTable = async (req, res) => {
  try {
    const table = await RestaurantTable.findByIdAndDelete(
      req.params.id
    );

    if (!table) {
      return res.status(404).json({
        success: false,
        message: "Table not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Table deleted successfully"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};