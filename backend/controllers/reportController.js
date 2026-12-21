const Order = require("../models/Order");

exports.getSalesReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const match = {
      orderStatus: "completed",
      paymentStatus: "paid"
    };

    if (startDate || endDate) {
      match.createdAt = {};

      if (startDate) {
        match.createdAt.$gte = new Date(startDate);
      }

      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        match.createdAt.$lte = end;
      }
    }

    const report = await Order.aggregate([
      { $match: match },
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          totalRevenue: { $sum: "$total" },
          totalItemsSold: {
            $sum: {
              $sum: "$items.quantity"
            }
          }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      report: report[0] || {
        totalOrders: 0,
        totalRevenue: 0,
        totalItemsSold: 0
      }
    });
  } catch (error) {
    console.error("Sales Report Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to generate sales report"
    });
  }
};