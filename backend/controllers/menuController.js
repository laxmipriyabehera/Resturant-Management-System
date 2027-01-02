const MenuItem = require("../models/MenuItem");
const cloudinary = require("../config/cloudinary");

// Upload image to Cloudinary
const uploadToCloudinary = (fileBuffer) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "restopro/menu-items",
        resource_type: "image"
      },
      (error, result) => {
        if (error) {
          reject(error);
        } else {
          resolve(result.secure_url);
        }
      }
    );

    stream.end(fileBuffer);
  });
};

// Get All Menu Items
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

// Create Menu Item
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

    let imageUrl = typeof image === "string" ? image : "";

    // Upload image if selected
    if (req.file) {
      imageUrl = await uploadToCloudinary(req.file.buffer);
    }

    const item = await MenuItem.create({
      name,
      description,
      category,
      price,
      image: imageUrl,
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

// Update Menu Item
exports.updateMenuItem = async (req, res) => {
  try {
    const updateData = { ...req.body };

    // Upload new image if selected
    if (req.file) {
      updateData.image = await uploadToCloudinary(req.file.buffer);
    }

    const item = await MenuItem.findByIdAndUpdate(
      req.params.id,
      updateData,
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

// Delete Menu Item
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