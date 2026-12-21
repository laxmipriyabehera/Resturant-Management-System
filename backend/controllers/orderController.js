
const Order = require("../models/Order");

exports.getOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("customer")
      .populate("table")
      .populate("createdBy", "name")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: orders.length,
      orders
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch orders"
    });
  }
};

exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate("customer")
      .populate("table")
      .populate("createdBy", "name");

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found"
      });
    }

    res.json({
      success: true,
      order
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch order"
    });
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const { orderStatus } = req.body;

    const allowedStatuses = [
      "pending",
      "confirmed",
      "preparing",
      "ready",
      "served",
      "completed",
      "cancelled"
    ];

    if (!allowedStatuses.includes(orderStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status"
      });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { orderStatus },
      { new: true, runValidators: true }
    );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found"
      });
    }

    res.json({
      success: true,
      message: "Order status updated successfully",
      order
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update order status"
    });
  }
};

exports.createOrder = async (req, res) => {
  try {
    const {
      orderNumber,
      customer,
      table,
      orderType,
      items,
      subtotal,
      tax,
      discount,
      total
    } = req.body;

    if (
      !orderNumber ||
      !orderType ||
      !items ||
      !items.length ||
      subtotal === undefined ||
      total === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Required order details are missing"
      });
    }

    const order = await Order.create({
      orderNumber,
      customer,
      table,
      orderType,
      items,
      subtotal,
      tax,
      discount,
      total,
      createdBy: req.user.id
    });

    res.status(201).json({
      success: true,
      message: "Order created successfully",
      order
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Order number already exists"
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to create order"
    });
  }
};

exports.updatePayment = async (req, res) => {
  try {
    const { paymentMethod } = req.body;

    const allowedMethods = ["cash", "upi", "card"];

    if (!allowedMethods.includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment method"
      });
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found"
      });
    }

    if (order.paymentStatus === "paid") {
      return res.status(400).json({
        success: false,
        message: "Order is already paid"
      });
    }

    if (order.orderStatus === "cancelled") {
      return res.status(400).json({
        success: false,
        message: "Cancelled order cannot be paid"
      });
    }

    order.paymentMethod = paymentMethod;
    order.paymentStatus = "paid";

    await order.save();

    res.json({
      success: true,
      message: "Payment completed successfully",
      order
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Payment update failed"
    });
  }
};
