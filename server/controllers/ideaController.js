import BusinessIdea from "../models/BusinessIdea.js";
import Investment from "../models/Investment.js";
import VerificationDocument from "../models/VerificationDocument.js";

// ======================================
// CREATE BUSINESS IDEA
// ======================================

export async function createIdea(req, res) {
  try {
    const {
      title,
      companyName,
      description,
      category,
      subCategory,
      businessStage,
      fundingRequired,
      minimumInvestment,
      equityOffered,
      city,
      state,
      country,
      businessModel,
      targetMarket,
    } = req.body;

    const requiredFields = {
      title,
      companyName,
      description,
      category,
      businessStage,
      fundingRequired,
      minimumInvestment,
      equityOffered,
      city,
      state,
    };

    const missingFields = Object.entries(requiredFields)
      .filter(
        ([, value]) =>
          value === undefined ||
          value === null ||
          String(value).trim() === ""
      )
      .map(([key]) => key);

    if (missingFields.length > 0) {
      return res.status(400).json({
        message: `Missing fields: ${missingFields.join(", ")}`,
      });
    }

    const funding = Number(fundingRequired);
    const minimum = Number(minimumInvestment);
    const equity = Number(equityOffered);

    if (
      Number.isNaN(funding) ||
      Number.isNaN(minimum) ||
      Number.isNaN(equity)
    ) {
      return res.status(400).json({
        message: "Funding and equity values must be numbers.",
      });
    }

    if (funding <= 0) {
      return res.status(400).json({
        message: "Funding required must be greater than zero.",
      });
    }

    if (minimum <= 0) {
      return res.status(400).json({
        message: "Minimum investment must be greater than zero.",
      });
    }

    if (minimum > funding) {
      return res.status(400).json({
        message:
          "Minimum investment cannot exceed required funding.",
      });
    }

    if (equity < 0 || equity > 100) {
      return res.status(400).json({
        message: "Equity must be between 0 and 100.",
      });
    }

    const idea = await BusinessIdea.create({
      entrepreneur: req.user._id,

      title,
      companyName,
      description,
      category,
      subCategory,
      businessStage,

      fundingRequired: funding,
      amountRaised: 0,
      minimumInvestment: minimum,
      equityOffered: equity,

      city,
      state,
      country: country || "India",

      businessModel,
      targetMarket,

      // New business ideas always need admin verification.
      verificationStatus: "PENDING",
      verificationComment: "",
      verifiedBy: null,
      verifiedAt: null,

      fundingStatus: "OPEN",
    });

    return res.status(201).json({
      message:
        "Business idea submitted successfully.",
      idea,
    });
  } catch (error) {
    console.error(
      "Create idea error:",
      error
    );

    return res.status(500).json({
      message:
        "Could not create business idea.",
    });
  }
}


// ======================================
// GET ENTREPRENEUR'S OWN IDEAS
// ======================================

export async function getMyIdeas(req, res) {
  try {
    const ideas = await BusinessIdea.find({
      entrepreneur: req.user._id,
    }).sort({
      createdAt: -1,
    });

    return res.json({
      ideas,
    });
  } catch (error) {
    console.error(
      "Get my ideas error:",
      error
    );

    return res.status(500).json({
      message:
        "Could not load your ideas.",
    });
  }
}


// ======================================
// GET INVESTOR IDEAS
// ADVANCED SEARCH & FILTER
// ONLY VERIFIED BUSINESS IDEAS
// ======================================

export async function getIdeas(req, res) {
  try {
    const {
      category,
      city,
      state,
      businessStage,
      maxFunding,
      minFunding,
      maxInvestment,
      minEquity,
      q,
      sort,
    } = req.query;

    // ======================================
    // BASE SECURITY FILTER
    // ======================================

    const filter = {
      fundingStatus: "OPEN",
      verificationStatus: "VERIFIED",
    };

    // ======================================
    // CATEGORY
    // ======================================

    if (category) {
      filter.category = category;
    }

    // ======================================
    // CITY
    // ======================================

    if (city && city.trim()) {
      filter.city = {
        $regex: city.trim(),
        $options: "i",
      };
    }

    // ======================================
    // STATE
    // ======================================

    if (state && state.trim()) {
      filter.state = {
        $regex: state.trim(),
        $options: "i",
      };
    }

    // ======================================
    // BUSINESS STAGE
    // ======================================

    if (businessStage) {
      filter.businessStage = businessStage;
    }

    // ======================================
    // FUNDING RANGE
    // ======================================

    const fundingFilter = {};

    if (
      minFunding !== undefined &&
      minFunding !== "" &&
      !Number.isNaN(Number(minFunding))
    ) {
      fundingFilter.$gte = Number(minFunding);
    }

    if (
      maxFunding !== undefined &&
      maxFunding !== "" &&
      !Number.isNaN(Number(maxFunding))
    ) {
      fundingFilter.$lte = Number(maxFunding);
    }

    if (Object.keys(fundingFilter).length > 0) {
      filter.fundingRequired = fundingFilter;
    }

    // ======================================
    // MAXIMUM MINIMUM INVESTMENT
    // ======================================

    if (
      maxInvestment !== undefined &&
      maxInvestment !== "" &&
      !Number.isNaN(Number(maxInvestment))
    ) {
      filter.minimumInvestment = {
        $lte: Number(maxInvestment),
      };
    }

    // ======================================
    // MINIMUM EQUITY OFFERED
    // ======================================

    if (
      minEquity !== undefined &&
      minEquity !== "" &&
      !Number.isNaN(Number(minEquity))
    ) {
      filter.equityOffered = {
        $gte: Number(minEquity),
      };
    }

    // ======================================
    // KEYWORD SEARCH
    // ======================================

    if (q && q.trim()) {
      const searchTerm = q.trim();

      // Escape regex special characters
      // so user input does not break the query.
      const escapedSearchTerm = searchTerm.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      filter.$or = [
        {
          title: {
            $regex: escapedSearchTerm,
            $options: "i",
          },
        },
        {
          companyName: {
            $regex: escapedSearchTerm,
            $options: "i",
          },
        },
        {
          description: {
            $regex: escapedSearchTerm,
            $options: "i",
          },
        },
        {
          category: {
            $regex: escapedSearchTerm,
            $options: "i",
          },
        },
        {
          subCategory: {
            $regex: escapedSearchTerm,
            $options: "i",
          },
        },
        {
          businessModel: {
            $regex: escapedSearchTerm,
            $options: "i",
          },
        },
        {
          targetMarket: {
            $regex: escapedSearchTerm,
            $options: "i",
          },
        },
      ];
    }

    // ======================================
    // SORTING
    // ======================================

    let sortOption = {
      createdAt: -1,
    };

    switch (sort) {
      case "oldest":
        sortOption = {
          createdAt: 1,
        };
        break;

      case "funding-low":
        sortOption = {
          fundingRequired: 1,
        };
        break;

      case "funding-high":
        sortOption = {
          fundingRequired: -1,
        };
        break;

      case "equity-low":
        sortOption = {
          equityOffered: 1,
        };
        break;

      case "equity-high":
        sortOption = {
          equityOffered: -1,
        };
        break;

      case "most-funded":
        sortOption = {
          amountRaised: -1,
        };
        break;

      case "newest":
      default:
        sortOption = {
          createdAt: -1,
        };
        break;
    }

    // ======================================
    // DATABASE QUERY
    // ======================================

    const ideas = await BusinessIdea.find(filter)
      .populate(
        "entrepreneur",
        "name location verificationStatus"
      )
      .sort(sortOption);

    // ======================================
    // RESPONSE
    // ======================================

    return res.json({
      ideas,
      filters: {
        category: category || "",
        city: city || "",
        state: state || "",
        businessStage: businessStage || "",
        minFunding: minFunding || "",
        maxFunding: maxFunding || "",
        maxInvestment: maxInvestment || "",
        minEquity: minEquity || "",
        q: q || "",
        sort: sort || "newest",
      },
    });
  } catch (error) {
    console.error(
      "Get business ideas error:",
      error
    );

    return res.status(500).json({
      message:
        "Could not load business ideas.",
    });
  }
}


// ======================================
// GET SINGLE IDEA
// ======================================

export async function getIdeaById(req, res) {
  try {
    const idea = await BusinessIdea.findById(
      req.params.id
    ).populate(
      "entrepreneur",
      "name email location verificationStatus"
    );

    if (!idea) {
      return res.status(404).json({
        message:
          "Business idea not found.",
      });
    }

    return res.json({
      idea,
    });
  } catch (error) {
    console.error(
      "Get single idea error:",
      error
    );

    return res.status(500).json({
      message:
        "Could not load business idea.",
    });
  }
}


// ======================================
// UPDATE BUSINESS IDEA
// ======================================

export async function updateIdea(req, res) {
  try {
    const idea = await BusinessIdea.findOne({
      _id: req.params.id,
      entrepreneur: req.user._id,
    });

    if (!idea) {
      return res.status(404).json({
        message:
          "Business idea not found or you are not authorized to edit it.",
      });
    }

    const {
      title,
      companyName,
      description,
      category,
      subCategory,
      businessStage,
      fundingRequired,
      minimumInvestment,
      equityOffered,
      city,
      state,
      country,
      businessModel,
      targetMarket,
    } = req.body;

    // ======================================
    // CHECK CONFIRMED INVESTMENTS
    // ======================================

    const confirmedInvestment =
      await Investment.findOne({
        businessIdea: idea._id,
        status: "CONFIRMED",
      });

    // ======================================
    // FUNDING CANNOT CHANGE AFTER INVESTMENT
    // ======================================

    if (confirmedInvestment) {
      if (
        fundingRequired !== undefined &&
        Number(fundingRequired) !==
          Number(idea.fundingRequired)
      ) {
        return res.status(400).json({
          message:
            "Funding requirement cannot be changed after a confirmed investment.",
        });
      }

      if (
        equityOffered !== undefined &&
        Number(equityOffered) !==
          Number(idea.equityOffered)
      ) {
        return res.status(400).json({
          message:
            "Equity offered cannot be changed after a confirmed investment.",
        });
      }
    }

    // ======================================
    // VALIDATE NUMBERS
    // ======================================

    if (
      fundingRequired !== undefined &&
      Number.isNaN(Number(fundingRequired))
    ) {
      return res.status(400).json({
        message:
          "Funding required must be a number.",
      });
    }

    if (
      minimumInvestment !== undefined &&
      Number.isNaN(Number(minimumInvestment))
    ) {
      return res.status(400).json({
        message:
          "Minimum investment must be a number.",
      });
    }

    if (
      equityOffered !== undefined &&
      Number.isNaN(Number(equityOffered))
    ) {
      return res.status(400).json({
        message:
          "Equity offered must be a number.",
      });
    }

    // ======================================
    // CALCULATE NEW VALUES
    // ======================================

    const newFunding =
      fundingRequired !== undefined
        ? Number(fundingRequired)
        : Number(idea.fundingRequired);

    const newMinimum =
      minimumInvestment !== undefined
        ? Number(minimumInvestment)
        : Number(idea.minimumInvestment);

    const newEquity =
      equityOffered !== undefined
        ? Number(equityOffered)
        : Number(idea.equityOffered);

    // ======================================
    // VALIDATE FUNDING
    // ======================================

    if (newFunding <= 0) {
      return res.status(400).json({
        message:
          "Funding required must be greater than zero.",
      });
    }

    if (newMinimum <= 0) {
      return res.status(400).json({
        message:
          "Minimum investment must be greater than zero.",
      });
    }

    if (newMinimum > newFunding) {
      return res.status(400).json({
        message:
          "Minimum investment cannot exceed required funding.",
      });
    }

    if (
      newEquity < 0 ||
      newEquity > 100
    ) {
      return res.status(400).json({
        message:
          "Equity must be between 0 and 100.",
      });
    }

    // ======================================
    // PREVENT FUNDING TARGET BELOW
    // ALREADY RAISED AMOUNT
    // ======================================

    if (
      newFunding <
      Number(idea.amountRaised || 0)
    ) {
      return res.status(400).json({
        message:
          "Funding required cannot be lower than the amount already raised.",
      });
    }

    // ======================================
    // UPDATE FIELDS
    // ======================================

    if (title !== undefined)
      idea.title = title;

    if (companyName !== undefined)
      idea.companyName = companyName;

    if (description !== undefined)
      idea.description = description;

    if (category !== undefined)
      idea.category = category;

    if (subCategory !== undefined)
      idea.subCategory = subCategory;

    if (businessStage !== undefined)
      idea.businessStage = businessStage;

    if (fundingRequired !== undefined)
      idea.fundingRequired = newFunding;

    if (minimumInvestment !== undefined)
      idea.minimumInvestment = newMinimum;

    if (equityOffered !== undefined)
      idea.equityOffered = newEquity;

    if (city !== undefined)
      idea.city = city;

    if (state !== undefined)
      idea.state = state;

    if (country !== undefined)
      idea.country = country;

    if (businessModel !== undefined)
      idea.businessModel = businessModel;

    if (targetMarket !== undefined)
      idea.targetMarket = targetMarket;

    // ======================================
    // RE-VERIFICATION
    // ======================================

    idea.verificationStatus = "PENDING";

    idea.verificationComment = "";

    idea.verifiedBy = null;

    idea.verifiedAt = null;

    await idea.save();

    return res.status(200).json({
      message:
        "Business idea updated successfully and sent for verification again.",
      idea,
    });
  } catch (error) {
    console.error(
      "Update idea error:",
      error
    );

    return res.status(500).json({
      message:
        "Failed to update business idea.",
    });
  }
}


// ======================================
// DELETE BUSINESS IDEA
// ======================================

export async function deleteIdea(req, res) {
  try {
    const idea = await BusinessIdea.findOne({
      _id: req.params.id,
      entrepreneur: req.user._id,
    });

    if (!idea) {
      return res.status(404).json({
        message:
          "Business idea not found or you are not authorized to delete it.",
      });
    }

    // ======================================
    // CHECK ACTIVE / CONFIRMED INVESTMENTS
    // ======================================

    const activeInvestment =
      await Investment.findOne({
        businessIdea: idea._id,

        status: {
          $in: [
            "PENDING",
            "CONFIRMED",
          ],
        },
      });

    if (activeInvestment) {
      return res.status(400).json({
        message:
          "This business idea cannot be deleted because it has an active or confirmed investment.",
      });
    }

    // ======================================
    // DELETE PRIVATE VERIFICATION DOCUMENTS
    // ======================================

    const documents =
      await VerificationDocument.find({
        businessIdea: idea._id,
      });

    for (const document of documents) {
      try {
        if (
          document.storagePath
        ) {
          const fs =
            await import("fs");

          if (
            fs.existsSync(
              document.storagePath
            )
          ) {
            fs.unlinkSync(
              document.storagePath
            );
          }
        }
      } catch (fileError) {
        console.error(
          "Could not delete private document:",
          fileError
        );
      }
    }

    await VerificationDocument.deleteMany({
      businessIdea: idea._id,
    });

    // ======================================
    // DELETE BUSINESS IDEA
    // ======================================

    await BusinessIdea.findByIdAndDelete(
      idea._id
    );

    return res.status(200).json({
      message:
        "Business idea deleted successfully.",
    });
  } catch (error) {
    console.error(
      "Delete idea error:",
      error
    );

    return res.status(500).json({
      message:
        "Failed to delete business idea.",
    });
  }
}