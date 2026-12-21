require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const readline = require("readline");
const User = require("../models/User");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const ask = (question) =>
  new Promise((resolve) => rl.question(question, resolve));

async function resetAdminPassword() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("\n--- RestoPro Admin Password Reset ---\n");

    const email = (await ask("Enter admin email: "))
      .trim()
      .toLowerCase();

    const newPassword = await ask("Enter new password: ");

    if (!email || newPassword.length < 8) {
      throw new Error("Email is required and password must be at least 8 characters.");
    }

    const admin = await User.findOne({
      email,
      role: "admin"
    });

    if (!admin) {
      throw new Error("Admin account not found with this email.");
    }

    admin.password = await bcrypt.hash(newPassword, 12);
    admin.status = "active";

    await admin.save();

    console.log("\nAdmin password reset successfully!");
    console.log("You can now login with your new password.");

  } catch (error) {
    console.error("\nError:", error.message);
    process.exitCode = 1;
  } finally {
    rl.close();

    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
}

resetAdminPassword();