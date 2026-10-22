
import mongoose from "mongoose";

const investmentProposalSchema = new mongoose.Schema(
  {
    entrepreneur: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    investor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    businessIdea: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "BusinessIdea",
      required: true,
      index: true,
    },

    requestedAmount: {
      type: Number,
      required: true,
      min: 1,
    },

    proposedEquity: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },

    message: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: "",
    },

    status: {
      type: String,
      enum: [
        "PENDING",
        "ACCEPTED",
        "REJECTED",
        "MORE_INFO_REQUIRED",
        "WITHDRAWN",
      ],
      default: "PENDING",
      index: true,
    },

    investorResponse: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: "",
    },

    respondedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate pending proposals for the same
// entrepreneur, investor, and business idea.
investmentProposalSchema.index(
  {
    entrepreneur: 1,
    investor: 1,
    businessIdea: 1,
  },
  {
    unique: true,
    partialFilterExpression: {
      status: "PENDING",
    },
  }
);

const InvestmentProposal = mongoose.model(
  "InvestmentProposal",
  investmentProposalSchema
);

export default InvestmentProposal;
