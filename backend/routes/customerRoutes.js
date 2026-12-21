const express = require("express");
const router = express.Router();

const {
  getCustomers,
  getCustomerById,
  createCustomer,
  updateCustomer,
  deleteCustomer
} = require("../controllers/customerController");

const { protect, authorize } = require("../middleware/auth");

// Get all customers
router.get("/", protect, getCustomers);

// Get single customer
router.get("/:id", protect, getCustomerById);

// Create customer
router.post(
  "/",
  protect,
  authorize("admin", "manager", "cashier"),
  createCustomer
);

// Update customer
router.put(
  "/:id",
  protect,
  authorize("admin", "manager", "cashier"),
  updateCustomer
);

// Delete customer
router.delete(
  "/:id",
  protect,
  authorize("admin", "manager"),
  deleteCustomer
);

module.exports = router;