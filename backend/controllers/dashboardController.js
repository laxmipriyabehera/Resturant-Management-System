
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

exports.getSalesAnalytics = async (req, res) => {
  try {
    const { period = "week" } = req.query;

    if (!["week", "month"].includes(period)) {
      return res.status(400).json({
        success: false,
        message: "Invalid sales period"
      });
    }

    const days = period === "week" ? 7 : 30;

    const startDate = new Date(
      Date.now() - days * 24 * 60 * 60 * 1000
    );

    const sales = await Order.aggregate([
      {
        $match: {
          orderStatus: "completed",
          paymentStatus: "paid",
          createdAt: {
            $gte: startDate
          }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m-%d",
              date: "$createdAt",
              timezone: "Asia/Kolkata"
            }
          },
          revenue: {
            $sum: "$total"
          },
          orders: {
            $sum: 1
          }
        }
      },
      {
        $sort: {
          _id: 1
        }
      }
    ]);

    res.status(200).json({
      success: true,
      period,
      sales
    });

  } catch (error) {
    console.error("Sales Analytics Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch sales analytics"
    });
  }
};
exports.getTopSellingItems = async (req, res) => {
  try {
    const items = await Order.aggregate([
      {
        $match: {
          orderStatus: "completed",
          paymentStatus: "paid"
        }
      },
      {
        $unwind: "$items"
      },
      {
        $group: {
          _id: "$items.name",
          totalQuantity: {
            $sum: "$items.quantity"
          },
          totalRevenue: {
            $sum: {
              $multiply: [
                "$items.quantity",
                "$items.price"
              ]
            }
          }
        }
      },
      {
        $sort: {
          totalQuantity: -1
        }
      },
      {
        $limit: 5
      },
      {
        $project: {
          _id: 0,
          name: "$_id",
          totalQuantity: 1,
          totalRevenue: 1
        }
      }
    ]);

    res.status(200).json({
      success: true,
      items
    });

  } catch (error) {
    console.error("Top Selling Items Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch top selling items"
    });
  }
};