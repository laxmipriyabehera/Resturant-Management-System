const express = require("express");
const router = express.Router();

const {
  getMenuItems,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem
} = require("../controllers/menuController");

const { protect, authorize } =
  require("../middleware/auth");

// Public menu access
router.get("/", getMenuItems);

// Admin and Manager only
router.post(
  "/",
  protect,
  authorize("admin", "manager"),
  createMenuItem
);

router.put(
  "/:id",
  protect,
  authorize("admin", "manager"),
  updateMenuItem
);

router.delete(
  "/:id",
  protect,
  authorize("admin", "manager"),
  deleteMenuItem
);

module.exports = router;