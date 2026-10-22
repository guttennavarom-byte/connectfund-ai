
import mongoose from "mongoose";
import User from "../models/User.js";
import BusinessIdea from "../models/BusinessIdea.js";
import InvestmentProposal from "../models/InvestmentProposal.js";
import { createNotification } from "./notificationController.js";

// GET /api/proposals/investors
// List active investors so entrepreneurs can select a recipient.
export async function getInvestors(req, res) {
  try {
    const investors = await User.find({
      role: "investor",
      isActive: true,
    })
      .select("name email location verificationStatus")
      .sort({ name: 1 })
      .limit(200);

    return res.json({ investors });
  } catch (error) {
    console.error("Get investors error:", error);
    return res.status(500).json({
      message: "Could not load investors.",
    });
  }
}

// POST /api/proposals
// Entrepreneur sends a proposal to one investor.
export async function createProposal(req, res) {
  try {
    const {
      businessIdeaId,
      investorId,
      requestedAmount,
      proposedEquity,
      message = "",
    } = req.body;

    if (
      !mongoose.isValidObjectId(businessIdeaId) ||
      !mongoose.isValidObjectId(investorId)
    ) {
      return res.status(400).json({
        message: "Please select a valid business idea and investor.",
      });
    }

    const amount = Number(requestedAmount);
    const equity = Number(proposedEquity);

    if (!Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json({
        message: "Requested investment must be greater than zero.",
      });
    }

    if (!Number.isFinite(equity) || equity <= 0 || equity > 100) {
      return res.status(400).json({
        message: "Proposed equity must be greater than 0 and at most 100%.",
      });
    }

    if (typeof message !== "string" || message.length > 2000) {
      return res.status(400).json({
        message: "The message must be 2,000 characters or fewer.",
      });
    }

    const [idea, investor] = await Promise.all([
      BusinessIdea.findOne({
        _id: businessIdeaId,
        entrepreneur: req.user._id,
      }),
      User.findOne({
        _id: investorId,
        role: "investor",
        isActive: true,
      }),
    ]);

    if (!idea) {
      return res.status(404).json({
        message: "Business idea not found in your account.",
      });
    }

    if (!investor) {
      return res.status(404).json({
        message: "The selected active investor was not found.",
      });
    }

    console.log("Business idea funding check:", {
  id: idea._id,
  verificationStatus: idea.verificationStatus,
  fundingStatus: idea.fundingStatus,
});

    if (
      idea.verificationStatus !== "VERIFIED" ||
      idea.fundingStatus !== "OPEN"
    ) {
      return res.status(400).json({
        message: "Only verified business ideas with open funding can receive proposals.",
      });
    }

    if (amount < Number(idea.minimumInvestment)) {
      return res.status(400).json({
        message: `The requested amount must be at least ₹${idea.minimumInvestment}.`,
      });
    }

    const remainingFunding =
      Number(idea.fundingRequired) - Number(idea.amountRaised || 0);

    if (amount > remainingFunding) {
      return res.status(400).json({
        message: "The requested amount exceeds the remaining funding requirement.",
      });
    }

    if (equity > Number(idea.equityOffered)) {
      return res.status(400).json({
        message: `Proposed equity cannot exceed the ${idea.equityOffered}% offered for this business idea.`,
      });
    }

    const existingProposal = await InvestmentProposal.findOne({
      entrepreneur: req.user._id,
      investor: investor._id,
      businessIdea: idea._id,
      status: "PENDING",
    });

    if (existingProposal) {
      return res.status(409).json({
        message: "You already have a pending proposal for this investor and idea.",
      });
    }

    const proposal = await InvestmentProposal.create({
      entrepreneur: req.user._id,
      investor: investor._id,
      businessIdea: idea._id,
      requestedAmount: amount,
      proposedEquity: equity,
      message: message.trim(),
    });

    await createNotification({
      recipient: investor._id,
      sender: req.user._id,
      type: "INVESTMENT_PROPOSAL",
      title: "New investment proposal",
      message: `${req.user.name} has sent you an investment proposal for ${idea.companyName}.`,
      relatedIdea: idea._id,
      actionUrl: `/ideas/${idea._id}`,
    });

    const populatedProposal = await InvestmentProposal.findById(proposal._id)
      .populate("entrepreneur", "name email location")
      .populate("investor", "name email")
      .populate("businessIdea", "title companyName category description fundingRequired minimumInvestment equityOffered");

    return res.status(201).json({
      message: "Investment proposal sent successfully.",
      proposal: populatedProposal,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "A pending proposal already exists for this investor and idea.",
      });
    }

    console.error("Create proposal error:", error);
    return res.status(500).json({
      message: "Could not send the investment proposal.",
    });
  }
}

// GET /api/proposals/sent
// Entrepreneur sees proposals they sent.
export async function getSentProposals(req, res) {
  try {
    const proposals = await InvestmentProposal.find({
      entrepreneur: req.user._id,
    })
      .populate("investor", "name email location")
      .populate("businessIdea", "title companyName category fundingRequired")
      .sort({ createdAt: -1 });

    return res.json({ proposals });
  } catch (error) {
    console.error("Get sent proposals error:", error);
    return res.status(500).json({
      message: "Could not load your sent proposals.",
    });
  }
}

// GET /api/proposals/received
// Investor sees proposals addressed to them.
export async function getReceivedProposals(req, res) {
  try {
    const proposals = await InvestmentProposal.find({
      investor: req.user._id,
    })
      .populate("entrepreneur", "name email location verificationStatus")
      .populate(
        "businessIdea",
        "title companyName category description businessStage fundingRequired amountRaised minimumInvestment equityOffered city state country businessModel targetMarket verificationStatus"
      )
      .sort({ createdAt: -1 });

    return res.json({ proposals });
  } catch (error) {
    console.error("Get received proposals error:", error);
    return res.status(500).json({
      message: "Could not load received proposals.",
    });
  }
}

// PATCH /api/proposals/:id/respond
// Investor responds to a proposal that is still pending.
export async function respondToProposal(req, res) {
  try {
    const { status, investorResponse = "" } = req.body;

    const allowedStatuses = [
      "ACCEPTED",
      "REJECTED",
      "MORE_INFO_REQUIRED",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Choose ACCEPTED, REJECTED, or MORE_INFO_REQUIRED.",
      });
    }

    if (
      typeof investorResponse !== "string" ||
      investorResponse.length > 2000
    ) {
      return res.status(400).json({
        message: "Your response must be 2,000 characters or fewer.",
      });
    }

    const proposal = await InvestmentProposal.findOne({
      _id: req.params.id,
      investor: req.user._id,
    });

    if (!proposal) {
      return res.status(404).json({
        message: "Proposal not found in your received proposals.",
      });
    }

    if (proposal.status !== "PENDING") {
      return res.status(409).json({
        message: "This proposal has already been responded to.",
      });
    }

    proposal.status = status;
    proposal.investorResponse = investorResponse.trim();
    proposal.respondedAt = new Date();
    await proposal.save();

    const idea = await BusinessIdea.findById(proposal.businessIdea);

    const statusMessages = {
      ACCEPTED: "Your proposal was accepted. You can now discuss due diligence and final investment terms.",
      REJECTED: "The investor has declined your investment proposal.",
      MORE_INFO_REQUIRED: "The investor needs more information about your proposal.",
    };

    await createNotification({
      recipient: proposal.entrepreneur,
      sender: req.user._id,
      type:
        status === "ACCEPTED"
          ? "PROPOSAL_ACCEPTED"
          : status === "REJECTED"
            ? "PROPOSAL_REJECTED"
            : "PROPOSAL_MORE_INFO",
      title:
        status === "ACCEPTED"
          ? "Investment proposal accepted"
          : status === "REJECTED"
            ? "Investment proposal declined"
            : "Investor requested more information",
      message: `${req.user.name}: ${statusMessages[status]}${investorResponse.trim() ? ` Response: ${investorResponse.trim()}` : ""}`,
      relatedIdea: proposal.businessIdea,
      actionUrl: "/entrepreneur",
    });

    const updatedProposal = await InvestmentProposal.findById(proposal._id)
      .populate("entrepreneur", "name email")
      .populate("investor", "name email")
      .populate("businessIdea", "title companyName");

    return res.json({
      message: "Your response has been saved.",
      proposal: updatedProposal,
    });
  } catch (error) {
    console.error("Respond to proposal error:", error);
    return res.status(500).json({
      message: "Could not respond to the proposal.",
    });
  }
}
