import mongoose from "mongoose";

const verificationDocumentSchema =
  new mongoose.Schema(
    {
      businessIdea: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "BusinessIdea",
        required: true,
        index: true,
      },

      entrepreneur: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true,
      },

      documentType: {
        type: String,
        enum: [
          "GOVERNMENT_ID",
          "BUSINESS_REGISTRATION",
          "ADDRESS_PROOF",
          "PITCH_DECK",
          "OTHER",
        ],
        required: true,
      },

      originalName: {
        type: String,
        required: true,
      },

      storagePath: {
        type: String,
        required: true,
      },

      mimeType: {
        type: String,
        required: true,
      },

      fileSize: {
        type: Number,
        required: true,
      },

      status: {
        type: String,
        enum: [
          "PENDING",
          "ACCEPTED",
          "REJECTED",
        ],
        default: "PENDING",
      },

      adminComment: {
        type: String,
        default: "",
      },

      reviewedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null,
      },

      reviewedAt: {
        type: Date,
        default: null,
      },
    },
    {
      timestamps: true,
    }
  );

const VerificationDocument =
  mongoose.model(
    "VerificationDocument",
    verificationDocumentSchema
  );

export default VerificationDocument;