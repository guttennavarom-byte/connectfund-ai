import express from "express";

import {
  uploadVerificationDocument,
  getMyVerificationDocuments,
  deleteVerificationDocument,
} from "../controllers/verificationController.js";

import { protect } from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.get(
  "/:ideaId",
  protect,
  getMyVerificationDocuments
);

router.post(
  "/:ideaId/upload",
  protect,
  upload.single("document"),
  uploadVerificationDocument
);

router.delete(
  "/document/:documentId",
  protect,
  deleteVerificationDocument
);

export default router;