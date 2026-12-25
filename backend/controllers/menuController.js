
const MenuItem = require("../models/MenuItem");

exports.getMenuItems = async (req, res) => {
  try {
    const items = await MenuItem.find()
      .populate("category", "name")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: items.length,
      items
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch menu items"
    });
  }
};

exports.createMenuItem = async (req, res) => {
  try {
    const {
      name,
      description,
      category,
      price,
      image,
      foodType,
      preparationTime,
      isAvailable
    } = req.body;

    if (!name || !category || price === undefined) {
      return res.status(400).json({
        success: false,
        message: "Name, category and price are required"
      });
    }

    const item = await MenuItem.create({
      name,
      description,
      category,
      price,
      image,
      foodType,
      preparationTime,
      isAvailable
    });

    res.status(201).json({
      success: true,
      message: "Menu item created successfully",
      item
    });
  } catch (error) {
    console.error("Create Menu Item Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create menu item"
    });
  }
};

exports.updateMenuItem = async (req, res) => {
  try {
    const item = await MenuItem.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Menu item not found"
      });
    }

    res.json({
      success: true,
      message: "Menu item updated successfully",
      item
    });
  } catch (error) {
    console.error("Update Menu Item Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update menu item"
    });
  }
};

exports.deleteMenuItem = async (req, res) => {
  try {
    const item = await MenuItem.findByIdAndDelete(req.params.id);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Menu item not found"
      });
    }

    res.json({
      success: true,
      message: "Menu item deleted successfully"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete menu item"
    });
  }
};
