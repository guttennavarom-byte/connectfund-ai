import jwt from "jsonwebtoken";
import User from "../models/User.js";

export async function protect(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Authentication required."
      });
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    const user = await User.findById(
      decoded.userId
    ).select("-passwordHash");

    if (!user) {
      return res.status(401).json({
        message: "User not found."
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        message: "Your account is inactive."
      });
    }

    req.user = user;

    next();

  } catch (error) {

    return res.status(401).json({
      message: "Invalid or expired token."
    });
  }
}


export function allowRoles(...roles) {

  return (req, res, next) => {

    if (!req.user) {
      return res.status(401).json({
        message: "Authentication required."
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        message: "You do not have permission for this action."
      });
    }

    next();
  };
}