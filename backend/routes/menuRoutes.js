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

const upload = require("../middleware/upload");

// Public menu access
router.get("/", getMenuItems);

// Admin and Manager only
router.post(
  "/",
  protect,
  authorize("admin", "manager"),
  upload.single("image"),
  createMenuItem
);

router.put(
  "/:id",
  protect,
  authorize("admin", "manager"),
  upload.single("image"),
  updateMenuItem
);

router.delete(
  "/:id",
  protect,
  authorize("admin", "manager"),
  deleteMenuItem
);

module.exports = router;