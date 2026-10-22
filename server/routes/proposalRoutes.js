
import express from "express";

import {
  getInvestors,
  createProposal,
  getSentProposals,
  getReceivedProposals,
  respondToProposal,
} from "../controllers/proposalController.js";

import {
  protect,
  allowRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// List available investors for entrepreneurs.
router.get(
  "/investors",
  protect,
  allowRoles("entrepreneur"),
  getInvestors
);

// Proposals sent by the logged-in entrepreneur.
router.get(
  "/sent",
  protect,
  allowRoles("entrepreneur"),
  getSentProposals
);

// Proposals received by the logged-in investor.
router.get(
  "/received",
  protect,
  allowRoles("investor"),
  getReceivedProposals
);

// Send a proposal.
router.post(
  "/",
  protect,
  allowRoles("entrepreneur"),
  createProposal
);

// Respond to a proposal.
router.patch(
  "/:id/respond",
  protect,
  allowRoles("investor"),
  respondToProposal
);

export default router;
