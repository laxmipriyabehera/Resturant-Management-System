const express = require("express");
const router = express.Router();

const {
  getTables,
  getTableById,
  createTable,
  updateTable,
  deleteTable
} = require("../controllers/tableController");

const { protect, authorize } = require("../middleware/auth");

// Get all tables
router.get("/", protect, getTables);

// Get single table
router.get("/:id", protect, getTableById);

// Create table
router.post(
  "/",
  protect,
  authorize("admin", "manager"),
  createTable
);

// Update table
router.put(
  "/:id",
  protect,
  authorize("admin", "manager"),
  updateTable
);

// Delete table
router.delete(
  "/:id",
  protect,
  authorize("admin", "manager"),
  deleteTable
);

module.exports = router;