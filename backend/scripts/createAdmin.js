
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

async function createAdmin() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("\n--- RestoPro Admin Setup ---\n");

    const name = await ask("Enter admin name: ");
    const email = (await ask("Enter admin email: "))
      .trim()
      .toLowerCase();

    const password = await ask("Enter admin password: ");

    if (!name.trim() || !email || password.length < 8) {
      throw new Error(
        "Name, email required and password must be at least 8 characters."
      );
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      throw new Error("User with this email already exists.");
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    await User.create({
      name: name.trim(),
      email,
      password: hashedPassword,
      role: "admin",
      status: "active"
    });

    console.log("\nAdmin created successfully!");
    console.log("Email:", email);
    console.log("Role: admin");

  } catch (error) {
    console.error("\nError:", error.message);
  } finally {
    rl.close();
    await mongoose.disconnect();
  }
}

createAdmin();
