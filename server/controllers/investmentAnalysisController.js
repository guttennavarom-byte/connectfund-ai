import BusinessIdea from "../models/BusinessIdea.js";
import User from "../models/User.js";

import {
  analyzeInvestmentOpportunity,
} from "../services/investmentAnalysisService.js";

export async function analyzeInvestment(req, res) {
  console.log("\n========================================");
  console.log("AI INVESTMENT ANALYSIS REQUEST");
  console.log("========================================");

  try {
    const { ideaId } = req.params;

    console.log("Idea ID:", ideaId);
    console.log("Logged-in user:", req.user?._id);
    console.log("Logged-in role:", req.user?.role);

    if (!ideaId) {
      return res.status(400).json({
        message: "Business idea ID is required.",
      });
    }

    const idea = await BusinessIdea.findById(ideaId);

    console.log(
      "Idea found:",
      !!idea
    );

    if (!idea) {
      return res.status(404).json({
        message: "Business opportunity not found.",
      });
    }

    console.log(
      "Idea verification status:",
      idea.verificationStatus
    );

    if (idea.verificationStatus !== "VERIFIED") {
      return res.status(403).json({
        message:
          "AI analysis is available only for verified business opportunities.",
      });
    }

    const investor =
      await User.findById(req.user._id)
        .select("name email role location");

    console.log(
      "Investor found:",
      !!investor
    );

    if (!investor) {
      return res.status(404).json({
        message: "Investor account not found.",
      });
    }

    console.log(
      "Investor role:",
      investor.role
    );

    if (investor.role !== "investor") {
      return res.status(403).json({
        message:
          "Only investors can request investment analysis.",
      });
    }

    console.log(
      "Calling investmentAnalysisService..."
    );

    const analysis =
      await analyzeInvestmentOpportunity({
        idea,
        investor,
      });

    console.log(
      "AI ANALYSIS SUCCESS"
    );

    console.log(
      "========================================\n"
    );

    return res.status(200).json({
      message:
        "Investment analysis generated successfully.",
      analysis,
    });

  } catch (error) {

    console.error("\n");
    console.error(
      "########################################"
    );
    console.error(
      "INVESTMENT ANALYSIS CONTROLLER ERROR"
    );
    console.error(
      "########################################"
    );

    console.error(
      "ERROR MESSAGE:",
      error?.message
    );

    console.error(
      "ERROR STATUS:",
      error?.status
    );

    console.error(
      "ERROR CODE:",
      error?.code
    );

    console.error(
      "ERROR NAME:",
      error?.name
    );

    console.error(
      "ERROR STACK:",
      error?.stack
    );

    console.error(
      "FULL ERROR:"
    );

    console.error(error);

    console.error(
      "########################################"
    );
    console.error("\n");

    return res.status(500).json({
      message:
        error?.message ||
        "Unable to generate investment analysis.",

      error:
        error?.message ||
        "Unknown server error",

      status:
        error?.status ||
        500,
    });
  }
}