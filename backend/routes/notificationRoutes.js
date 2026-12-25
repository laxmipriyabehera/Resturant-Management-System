const express = require("express");
const router = express.Router();

const {
  getNotifications,
  markAsRead,
  markAllAsRead,
  clearNotifications
} = require("../controllers/notificationController");

const { protect, authorize } = require("../middleware/auth");

// All notification routes require admin/manager login
router.use(protect, authorize("admin", "manager"));

router.get("/", getNotifications);

router.patch("/mark-all-read", markAllAsRead);

router.patch("/:id/read", markAsRead);

router.delete("/clear", clearNotifications);

module.exports = router;