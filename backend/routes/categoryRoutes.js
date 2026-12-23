const express = require("express");
const router = express.Router();

const {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory
} = require("../controllers/categoryController");

const { protect, authorize } =
  require("../middleware/auth");

// Public category access
router.get("/", getCategories);

// Admin and Manager only
router.post(
  "/",
  protect,
  authorize("admin", "manager"),
  createCategory
);

router.put(
  "/:id",
  protect,
  authorize("admin", "manager"),
  updateCategory
);

router.delete(
  "/:id",
  protect,
  authorize("admin", "manager"),
  deleteCategory
);

module.exports = router;