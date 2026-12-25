
const express = require("express");
const router = express.Router();

const {
  getOrders,
  getOrderById,
  createOrder,
  updateOrderStatus,
  updatePayment,
  cancelCustomerOrder,
  refundPayment
} = require("../controllers/orderController");

const { protect, authorize } =
  require("../middleware/auth");

router.use(protect);

router.patch(
  "/:id/refund",
  authorize("admin"),
  refundPayment
)

router.get("/", getOrders);

router.post(
  "/",
  authorize("admin", "manager", "cashier", "waiter", "customer"),
  createOrder
);

router.get("/:id", getOrderById);

router.patch(
  "/:id/cancel",
  authorize("customer"),
  cancelCustomerOrder
);

router.patch(
  "/:id/status",
  authorize("admin", "manager", "cashier", "waiter", "kitchen"),
  updateOrderStatus
);

router.patch(
  "/:id/payment",
  authorize("admin", "manager", "cashier"),
  updatePayment
);

module.exports = router;
