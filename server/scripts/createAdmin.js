
import "dotenv/config";
import dns from "node:dns";
import mongoose from "mongoose";
import User from "../models/User.js";

dns.setServers(["8.8.8.8", "1.1.1.1"]);

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

    if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
      throw new Error("ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD are required in .env");
    }

    if (ADMIN_PASSWORD.length < 8) {
      throw new Error("Admin password must be at least 8 characters");
    }

    const existingAdmin = await User.findOne({ role: "admin" });

    if (existingAdmin) {
      throw new Error("An admin account already exists");
    }

    let user = await User.findOne({ email: ADMIN_EMAIL.toLowerCase() })
      .select("+password");

    if (user) {
      user.name = ADMIN_NAME;
      user.password = ADMIN_PASSWORD;
      user.role = "admin";
      user.isEmailVerified = true;
    } else {
      user = new User({
        name: ADMIN_NAME,
        email: ADMIN_EMAIL,
        password: ADMIN_PASSWORD,
        role: "admin",
        isEmailVerified: true,
      });
    }

    await user.save();

    console.log("Admin account created successfully!");
    console.log("Admin email:", user.email);
  } catch (error) {
    console.error("Admin creation failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

createAdmin();
