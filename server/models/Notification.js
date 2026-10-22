import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    type: {
      type: String,
      enum: [
        "IDEA_VERIFIED",
        "IDEA_REJECTED",
        "NEW_INVESTMENT",
        "INVESTMENT_CONFIRMED",
        "INVESTMENT_FAILED",
        "DOCUMENT_ACCEPTED",
        "DOCUMENT_REJECTED",
        "NEW_MESSAGE",
        "MEETING_REQUEST",
        "MEETING_CONFIRMED",
        "SYSTEM",
        "INVESTMENT_PROPOSAL",
        "PROPOSAL_ACCEPTED",
        "PROPOSAL_REJECTED",
        "PROPOSAL_MORE_INFO_REQUIRED",
        

      ],
      default: "SYSTEM",
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    message: {
      type: String,
      required: true,
      trim: true,
    },

    relatedIdea: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "BusinessIdea",
      default: null,
    },

    relatedInvestment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Investment",
      default: null,
    },

    isRead: {
      type: Boolean,
      default: false,
      index: true,
    },

    actionUrl: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

const Notification = mongoose.model(
  "Notification",
  notificationSchema
);

export default Notification;