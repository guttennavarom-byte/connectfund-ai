export function adminOnly(req, res, next) {
  try {
    // protect middleware should already have
    // attached the logged-in user to req.user.
    if (!req.user) {
      return res.status(401).json({
        message: "Authentication required.",
      });
    }

    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Admin access required.",
      });
    }

    next();
  } catch (error) {
    console.error("Admin middleware error:", error);

    return res.status(500).json({
      message: "Admin authorization failed.",
    });
  }
}