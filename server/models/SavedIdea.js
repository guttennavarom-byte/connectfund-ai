import mongoose from "mongoose";

const savedIdeaSchema = new mongoose.Schema(
  {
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
  },
  {
    timestamps: true,
  }
);

// Prevent the same investor from saving the same idea multiple times
savedIdeaSchema.index(
  { investor: 1, businessIdea: 1 },
  { unique: true }
);

const SavedIdea = mongoose.model("SavedIdea", savedIdeaSchema);

export default SavedIdea;