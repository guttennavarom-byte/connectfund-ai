import mongoose from "mongoose";

const businessIdeaSchema = new mongoose.Schema(
  {

    verificationStatus: {
  type: String,
  enum: ["PENDING", "VERIFIED", "REJECTED"],
  default: "PENDING",
},

verificationComment: {
  type: String,
  default: "",
},

verifiedBy: {
  type: mongoose.Schema.Types.ObjectId,
  ref: "User",
  default: null,
},

verifiedAt: {
  type: Date,
  default: null,
},

    entrepreneur: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },

    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150
    },

    companyName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150
    },

    description: {
      type: String,
      required: true,
      minlength: 30,
      maxlength: 5000
    },

    category: {
      type: String,
      required: true,
      trim: true,
      index: true
    },

    subCategory: {
      type: String,
      trim: true
    },

    businessStage: {
      type: String,

      enum: [
        "Idea",
        "Prototype",
        "MVP",
        "Early Revenue",
        "Growth"
      ],

      required: true,

      index: true
    },

    fundingRequired: {
      type: Number,
      required: true,
      min: 0
    },
    amountRaised: {
      type: Number,
      default: 0,
      min: 0,
},

   

    minimumInvestment: {
      type: Number,
      required: true,
      min: 0
    },

    equityOffered: {
      type: Number,
      required: true,
      min: 0,
      max: 100
    },

    city: {
      type: String,
      required: true,
      trim: true,
      index: true
    },

    state: {
      type: String,
      required: true,
      trim: true,
      index: true
    },

    country: {
      type: String,
      default: "India",
      trim: true
    },

    businessModel: {
      type: String,
      maxlength: 2000
    },

    targetMarket: {
      type: String,
      maxlength: 2000
    },

    verificationStatus: {
      type: String,

      enum: [
        "PENDING",
        "VERIFIED",
        "REJECTED"
      ],

      default: "PENDING",

      index: true
    },

    fundingStatus: {
      type: String,

      enum: [
        "OPEN",
        "FUNDED",
        "CLOSED"
      ],

      default: "OPEN",

      index: true
    }
  },

  {
    timestamps: true
  }
);

const BusinessIdea = mongoose.model(
  "BusinessIdea",
  businessIdeaSchema
);

export default BusinessIdea;