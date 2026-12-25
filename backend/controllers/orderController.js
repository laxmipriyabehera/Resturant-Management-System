
const Order = require("../models/Order");
const createNotification = require("../utils/createNotification");

exports.getOrders = async (req, res) => {
  try {
    const filter = {};

    // Customer can see only their own orders
    if (req.user.role === "customer") {
      filter.customerUser = req.user.id;
    }

    const orders = await Order.find(filter)
      .populate("customer")
      .populate("customerUser", "name email")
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
    const filter = {
      _id: req.params.id
    };

    // Customer can access only their own order
    if (req.user.role === "customer") {
      filter.customerUser = req.user.id;
    }

    const order = await Order.findOne(filter)
      .populate("customer")
      .populate("customerUser", "name email")
      .populate("table")
      .populate("createdBy", "name");

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found"
      });
    }

    res.status(200).json({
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

    console.log("Creating order status notification...");

    await createNotification({
      title: "Order Status Updated",
      message: `Order ${order.orderNumber} status changed to ${orderStatus}.`,
      type: "status",
      relatedId: order._id
    });

    console.log("Order status notification process completed.");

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

    let customerId = customer;

    // Customer account ordering
    if (req.user.role === "customer") {
      const User = require("../models/User");
      const Customer = require("../models/Customer");

      const user = await User.findById(req.user.id);

      if (!user) {
        return res.status(404).json({
          success: false,
          message: "Customer account not found"
        });
      }

      let customerRecord = await Customer.findOne({
        email: user.email
      });

      if (!customerRecord) {
        customerRecord = await Customer.create({
          name: user.name,
          email: user.email,
          phone: user.phone
        });
      }

      customerId = customerRecord._id;
    }

    const order = await Order.create({
      orderNumber,
      customer: customerId,
      customerUser:
        req.user.role === "customer" ? req.user.id : undefined,
      table,
      orderType,
      items,
      subtotal,
      tax,
      discount,
      total,
      createdBy: req.user.id
    });

    // Create notification for new order
    await createNotification({
      title: "New Order Received",
      message: `A new order has been placed for ${order.orderNumber}`,
      type: "order",
      relatedId: order._id
    });

    res.status(201).json({
      success: true,
      message: "Order created successfully",
      order
    });

  } catch (error) {
    console.error("Create Order Error:", error);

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

    console.log("Payment updated successfully. Creating notification...");

  await createNotification({
    title: "Payment Completed",
    message: `Payment of ₹${order.total} received for order ${order.orderNumber}.`,
    type: "payment",
    relatedId: order._id
  });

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

exports.cancelCustomerOrder = async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      customerUser: req.user.id
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found"
      });
    }

    if (!["pending", "confirmed"].includes(order.orderStatus)) {
      return res.status(400).json({
        success: false,
        message: "This order cannot be cancelled"
      });
    }

    order.orderStatus = "cancelled";
    await order.save();
    
    await createNotification({
      title:"Order Cancelled",
      message: `Order ${order.orderNumber} has been cancelled by the customer.`,
      type:"cancel",
      relatedId: order._id
    });

    res.status(200).json({
      success: true,
      message: "Order cancelled successfully",
      order
    });

  } catch (error) {
    console.error("Cancel Order Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to cancel order"
    });
  }
};

// @desc Refund payment for a cancelled order
// @route PATCH /api/orders/:id/refund
exports.refundPayment = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found"
      });
    }

    if (order.orderStatus !== "cancelled") {
      return res.status(400).json({
        success: false,
        message: "Only cancelled orders can be refunded"
      });
    }

    if (order.paymentStatus !== "paid") {
      return res.status(400).json({
        success: false,
        message: "Only paid orders can be refunded"
      });
    }

    order.paymentStatus = "refunded";

    await order.save();

    await createNotification({
      title: "Payment Refunded",
      message: `Refund of ₹${order.total} processed for order ${order.orderNumber}.`,
      type: "payment",
      relatedId: order._id
    });

    res.status(200).json({
      success: true,
      message: "Payment refunded successfully",
      order
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Refund failed"
    });
  }
};
