import mongoose from "mongoose";

const investmentSchema = new mongoose.Schema(
  {
    investor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    entrepreneur: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    businessIdea: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "BusinessIdea",
      required: true,
    },

    amount: {
      type: Number,
      required: true,
      min: 1,
    },

    equityPercentage: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },

    razorpayOrderId: {
      type: String,
      default: null,
    },

    razorpayPaymentId: {
      type: String,
      default: null,
    },

    razorpaySignature: {
      type: String,
      default: null,
    },

    status: {
      type: String,
      enum: [
        "PENDING",
        "CONFIRMED",
        "CANCELLED",
        "REFUNDED",
      ],
      default: "PENDING",
    },

    paymentStatus: {
      type: String,
      enum: [
        "CREATED",
        "AUTHORIZED",
        "CAPTURED",
        "FAILED",
        "REFUNDED",
      ],
      default: "CREATED",
    },
  },
  {
    timestamps: true,
  }
);

const Investment = mongoose.model(
  "Investment",
  investmentSchema
);

export default Investment;