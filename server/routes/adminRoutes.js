import express from "express";

import {
  getDashboardStats,
  getAllIdeas,
  getIdeaDetails,
  verifyIdea,
  rejectIdea,

  getAllDocuments,
  getDocumentDetails,
  getDocumentFile,
  acceptDocument,
  rejectDocument,

  getAllUsers,
  getUserDetails,
} from "../controllers/adminController.js";

import { protect } from "../middleware/authMiddleware.js";
import { adminOnly } from "../middleware/adminMiddleware.js";

const router = express.Router();

// =====================================================
// DASHBOARD
// =====================================================

router.get(
  "/dashboard",
  protect,
  adminOnly,
  getDashboardStats
);

// =====================================================
// BUSINESS IDEAS
// =====================================================

router.get(
  "/ideas",
  protect,
  adminOnly,
  getAllIdeas
);

router.get(
  "/ideas/:id",
  protect,
  adminOnly,
  getIdeaDetails
);

router.patch(
  "/ideas/:id/verify",
  protect,
  adminOnly,
  verifyIdea
);

router.patch(
  "/ideas/:id/reject",
  protect,
  adminOnly,
  rejectIdea
);

// =====================================================
// VERIFICATION DOCUMENTS
// =====================================================

router.get(
  "/documents",
  protect,
  adminOnly,
  getAllDocuments
);

router.get(
  "/documents/:id/file",
  protect,
  adminOnly,
  getDocumentFile
);

router.get(
  "/documents/:id",
  protect,
  adminOnly,
  getDocumentDetails
);

router.patch(
  "/documents/:id/accept",
  protect,
  adminOnly,
  acceptDocument
);

router.patch(
  "/documents/:id/reject",
  protect,
  adminOnly,
  rejectDocument
);

// =====================================================
// USERS
// =====================================================

router.get(
  "/users",
  protect,
  adminOnly,
  getAllUsers
);

router.get(
  "/users/:id",
  protect,
  adminOnly,
  getUserDetails
);

export default router;