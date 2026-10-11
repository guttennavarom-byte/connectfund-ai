import express from "express";

import {
  createIdea,
  getMyIdeas,
  getIdeas,
  getIdeaById,
  updateIdea,
  deleteIdea,
} from "../controllers/ideaController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// ======================================
// CREATE BUSINESS IDEA
// ======================================

router.post(
  "/",
  protect,
  createIdea
);

// ======================================
// GET ENTREPRENEUR'S OWN IDEAS
// IMPORTANT: /my MUST COME BEFORE /:id
// ======================================

router.get(
  "/my",
  protect,
  getMyIdeas
);

// ======================================
// GET VERIFIED IDEAS FOR INVESTORS
// ======================================

router.get(
  "/",
  protect,
  getIdeas
);

// ======================================
// UPDATE BUSINESS IDEA
// ======================================

router.put(
  "/:id",
  protect,
  updateIdea
);

// ======================================
// DELETE BUSINESS IDEA
// ======================================

router.delete(
  "/:id",
  protect,
  deleteIdea
);

// ======================================
// GET SINGLE BUSINESS IDEA
// ======================================

router.get(
  "/:id",
  protect,
  getIdeaById
);

export default router;