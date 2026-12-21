const express = require("express");
const router = express.Router();

const { getSalesReport } = require("../controllers/reportController");

const { protect, authorize } = require("../middleware/auth");

router.get(
  "/sales",
  protect,
  authorize("admin", "manager"),
  getSalesReport
);

module.exports = router;