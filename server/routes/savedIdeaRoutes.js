import express from "express";

import {
  saveIdea,
  removeSavedIdea,
  getSavedIdeas,
  getSavedIdeaIds,
} from "../controllers/savedIdeaController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

function investorOnly(req, res, next) {
  if (!req.user) {
    return res.status(401).json({
      message: "Authentication required.",
    });
  }

  if (req.user.role !== "investor") {
    return res.status(403).json({
      message: "Only investors can save business ideas.",
    });
  }

  next();
}

// Get saved idea IDs
router.get(
  "/ids",
  protect,
  investorOnly,
  getSavedIdeaIds
);

// Get all saved ideas
router.get(
  "/",
  protect,
  investorOnly,
  getSavedIdeas
);

// Save an idea
router.post(
  "/:ideaId",
  protect,
  investorOnly,
  saveIdea
);

// Remove saved idea
router.delete(
  "/:ideaId",
  protect,
  investorOnly,
  removeSavedIdea
);

export default router;