import SavedIdea from "../models/SavedIdea.js";
import BusinessIdea from "../models/BusinessIdea.js";

// Save an idea
export async function saveIdea(req, res) {
  try {
    const { ideaId } = req.params;

    // Check if idea exists
    const idea = await BusinessIdea.findById(ideaId);

    if (!idea) {
      return res.status(404).json({
        message: "Business idea not found.",
      });
    }

    // Only verified ideas can be saved
    if (idea.verificationStatus !== "VERIFIED") {
      return res.status(400).json({
        message: "Only verified business ideas can be saved.",
      });
    }

    // Check if already saved
    const existingSave = await SavedIdea.findOne({
      investor: req.user._id,
      businessIdea: ideaId,
    });

    if (existingSave) {
      return res.status(409).json({
        message: "This idea is already saved.",
        saved: true,
      });
    }

    const savedIdea = await SavedIdea.create({
      investor: req.user._id,
      businessIdea: ideaId,
    });

    return res.status(201).json({
      message: "Idea saved successfully.",
      saved: true,
      savedIdea,
    });
  } catch (error) {
    console.error("Save idea error:", error);

    // Handle duplicate key race condition
    if (error.code === 11000) {
      return res.status(409).json({
        message: "This idea is already saved.",
        saved: true,
      });
    }

    return res.status(500).json({
      message: "Could not save idea.",
    });
  }
}


// Remove saved idea
export async function removeSavedIdea(req, res) {
  try {
    const { ideaId } = req.params;

    const deleted = await SavedIdea.findOneAndDelete({
      investor: req.user._id,
      businessIdea: ideaId,
    });

    if (!deleted) {
      return res.status(404).json({
        message: "Saved idea not found.",
      });
    }

    return res.json({
      message: "Idea removed from saved list.",
      saved: false,
    });
  } catch (error) {
    console.error("Remove saved idea error:", error);

    return res.status(500).json({
      message: "Could not remove saved idea.",
    });
  }
}


// Get all saved ideas
export async function getSavedIdeas(req, res) {
  try {
    const savedIdeas = await SavedIdea.find({
      investor: req.user._id,
    })
      .populate({
        path: "businessIdea",
        populate: {
          path: "entrepreneur",
          select: "name location verificationStatus",
        },
      })
      .sort({ createdAt: -1 });

    return res.json({
      savedIdeas,
      count: savedIdeas.length,
    });
  } catch (error) {
    console.error("Get saved ideas error:", error);

    return res.status(500).json({
      message: "Could not load saved ideas.",
    });
  }
}


// Get IDs of all saved ideas
// Useful for showing filled/unfilled heart icons
export async function getSavedIdeaIds(req, res) {
  try {
    const savedIdeas = await SavedIdea.find({
      investor: req.user._id,
    }).select("businessIdea");

    const ideaIds = savedIdeas.map(
      (item) => item.businessIdea.toString()
    );

    return res.json({
      ideaIds,
      count: ideaIds.length,
    });
  } catch (error) {
    console.error("Get saved idea IDs error:", error);

    return res.status(500).json({
      message: "Could not load saved idea IDs.",
    });
  }
}