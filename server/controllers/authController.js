import bcrypt from "bcryptjs";
import User from "../models/User.js";
import { createToken } from "../utils/token.js";

export async function register(req, res) {
  try {
    const {
      name,
      email,
      phone,
      password,
      role,
      city,
      state,
    } = req.body;

    if (!name || !email || !phone || !password || !role) {
      return res.status(400).json({
        message: "All required fields must be provided.",
      });
    }

    if (!["entrepreneur", "investor"].includes(role)) {
      return res.status(400).json({
        message: "Invalid role.",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must be at least 8 characters.",
      });
    }

    const existingUser = await User.findOne({
      email: email.toLowerCase(),
    });

    if (existingUser) {
      return res.status(409).json({
        message: "An account with this email already exists.",
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      phone,
      passwordHash,
      role,
      location: {
        city: city || "",
        state: state || "",
        country: "India",
      },
    });

    const token = createToken(user._id);

    return res.status(201).json({
      message: "Registration successful.",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        location: user.location,
      },
    });
  } catch (error) {
    console.error("Registration error:", error);

    return res.status(500).json({
      message: "Registration failed.",
    });
  }
}

export async function login(req, res) {
  try {
    const {
      email,
      password,
      role,
    } = req.body;

    if (!email || !password || !role) {
      return res.status(400).json({
        message:
          "Email, password and role are required.",
      });
    }

    // Normal users can login as entrepreneur/investor.
    // Admin login is allowed only for an account
    // that already has role === "admin".
    if (
      ![
        "entrepreneur",
        "investor",
        "admin",
      ].includes(role)
    ) {
      return res.status(400).json({
        message: "Invalid role.",
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase(),
    }).select("+passwordHash");

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    // The selected login role must match the
    // actual role stored in MongoDB.
    if (user.role !== role) {
      return res.status(403).json({
        message: `This account is registered as ${user.role}. Please select the correct login type.`,
      });
    }

    const passwordCorrect =
      await bcrypt.compare(
        password,
        user.passwordHash
      );

    if (!passwordCorrect) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        message:
          "This account has been deactivated.",
      });
    }

    const token = createToken(user._id);

    return res.json({
      message: "Login successful.",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        location: user.location,
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      message: "Login failed.",
    });
  }
}

export async function getMe(req, res) {
  return res.json({
    user: req.user,
  });
}