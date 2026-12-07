
const Order = require("../models/Order");
const Customer = require("../models/Customer");
const MenuItem = require("../models/MenuItem");

exports.getDashboardStats = async (req, res) => {
  try {
    const [
      totalOrders,
      totalCustomers,
      totalMenuItems,
      pendingOrders,
      preparingOrders,
      completedOrders,
      revenueData
    ] = await Promise.all([

      Order.countDocuments(),

      Customer.countDocuments(),

      MenuItem.countDocuments(),

      Order.countDocuments({ orderStatus: "pending" }),

      Order.countDocuments({ orderStatus: "preparing" }),

      Order.countDocuments({ orderStatus: "completed" }),

      Order.aggregate([
        {
          $match: {
            orderStatus: "completed",
            paymentStatus: "paid"
          }
        },
        {
          $group: {
            _id: null,
            total: { $sum: "$total" }
          }
        }
      ])
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalRevenue: revenueData[0]?.total || 0,
        totalOrders,
        totalCustomers,
        totalMenuItems,
        pendingOrders,
        preparingOrders,
        completedOrders
      }
    });

  } catch (error) {
    console.error("Dashboard Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard statistics"
    });
  }
};
