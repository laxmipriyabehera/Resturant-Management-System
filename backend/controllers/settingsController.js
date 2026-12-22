const Settings = require("../models/Settings");

// Get Restaurant Settings
exports.getSettings = async (req, res) => {
  try {
    let settings = await Settings.findOne();

    if (!settings) {
      settings = await Settings.create({
        restaurantName: "RestoPro"
      });
    }

    res.status(200).json({
      success: true,
      settings
    });

  } catch (error) {
    console.error("Get Settings Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch settings"
    });
  }
};

// Update Restaurant Settings
exports.updateSettings = async (req, res) => {
  try {
    const {
      restaurantName,
      address,
      phone,
      email,
      currency,
      taxPercentage
    } = req.body;

    let settings = await Settings.findOne();

    if (!settings) {
      settings = await Settings.create({
        restaurantName,
        address,
        phone,
        email,
        currency,
        taxPercentage
      });
    } else {
      settings = await Settings.findByIdAndUpdate(
        settings._id,
        {
          restaurantName,
          address,
          phone,
          email,
          currency,
          taxPercentage
        },
        {
          new: true,
          runValidators: true
        }
      );
    }

    res.status(200).json({
      success: true,
      message: "Settings updated successfully",
      settings
    });

  } catch (error) {
    console.error("Update Settings Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update settings"
    });
  }
};