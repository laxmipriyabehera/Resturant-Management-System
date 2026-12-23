
const express = require("express");
const router = express.Router();

const { login, me, updateProfile, changePassword, register } =
  require("../controllers/authController");

const { protect } = require("../middleware/auth");

router.post("/login", login);
router.post("/register", register);
router.get("/me", protect, me);
router.put("/profile", protect, updateProfile);
router.put("/change-password", protect, changePassword);

module.exports = router;
