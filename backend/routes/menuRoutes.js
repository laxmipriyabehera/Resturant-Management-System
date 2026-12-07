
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

router.use(protect);

router.get("/", getMenuItems);

router.post(
  "/",
  authorize("admin", "manager"),
  createMenuItem
);

router.put(
  "/:id",
  authorize("admin", "manager"),
  updateMenuItem
);

router.delete(
  "/:id",
  authorize("admin", "manager"),
  deleteMenuItem
);

module.exports = router;
