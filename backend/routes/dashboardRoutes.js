
const express = require("express");
const router = express.Router();

const { getDashboardStats, getSalesAnalytics, getTopSellingItems } =
  require("../controllers/dashboardController");

const { protect, authorize } =
  require("../middleware/auth");

router.get(
  "/stats",
  protect,
  authorize("admin", "manager"),
  getDashboardStats
);

router.get(
  "/sales-analytics",
  protect,
  authorize("admin", "manager"),
  getSalesAnalytics
);

router.get(
  "/top-selling-items",
  protect,
  authorize("admin", "manager"),
  getTopSellingItems
);

module.exports = router;
