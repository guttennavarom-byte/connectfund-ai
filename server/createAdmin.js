import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import User from "./models/User.js";

async function createAdmin() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    console.log("MongoDB connected.");

    const existingAdmin = await User.findOne({
      email: "admin@connectfund.com",
    });

    if (existingAdmin) {
      console.log(
        "Admin account already exists."
      );

      await mongoose.disconnect();
      return;
    }

    const passwordHash =
      await bcrypt.hash("Admin@12345", 12);

    const admin = await User.create({
      name: "CONNECTFUND Admin",
      email: "admin@connectfund.com",
      phone: "9999999999",
      passwordHash,
      role: "admin",
      location: {
        city: "",
        state: "",
        country: "India",
      },
      isActive: true,
      isVerified: true,
      verificationStatus: "VERIFIED",
    });

    console.log(
      "===================================="
    );

    console.log(
      "Admin created successfully!"
    );

    console.log(
      "Email: admin@connectfund.com"
    );

    console.log(
      "Password: Admin@12345"
    );

    console.log(
      "===================================="
    );

    console.log(
      "Admin ID:",
      admin._id.toString()
    );

    await mongoose.disconnect();
  } catch (error) {
    console.error(
      "Failed to create admin:",
      error
    );

    process.exit(1);
  }
}

createAdmin();