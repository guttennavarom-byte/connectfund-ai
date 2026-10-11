import fs from "fs";

import User from "../models/User.js";
import BusinessIdea from "../models/BusinessIdea.js";
import Investment from "../models/Investment.js";
import VerificationDocument from "../models/VerificationDocument.js";
import { createNotification } from "./notificationController.js";

// =====================================================
// DASHBOARD STATISTICS
// =====================================================

export async function getDashboardStats(req, res) {
  try {
    const [
      totalUsers,
      totalEntrepreneurs,
      totalInvestors,
      totalIdeas,
      pendingIdeas,
      verifiedIdeas,
      rejectedIdeas,
      pendingDocuments,
      totalInvestments,
      confirmedInvestments,
    ] = await Promise.all([
      User.countDocuments(),

      User.countDocuments({
        role: "entrepreneur",
      }),

      User.countDocuments({
        role: "investor",
      }),

      BusinessIdea.countDocuments(),

      BusinessIdea.countDocuments({
        verificationStatus: "PENDING",
      }),

      BusinessIdea.countDocuments({
        verificationStatus: "VERIFIED",
      }),

      BusinessIdea.countDocuments({
        verificationStatus: "REJECTED",
      }),

      VerificationDocument.countDocuments({
        status: "PENDING",
      }),

      Investment.countDocuments(),

      Investment.countDocuments({
        status: "CONFIRMED",
      }),
    ]);

    // Calculate total confirmed investment amount
    const investmentResult = await Investment.aggregate([
      {
        $match: {
          status: "CONFIRMED",
        },
      },
      {
        $group: {
          _id: null,
          totalAmount: {
            $sum: "$amount",
          },
        },
      },
    ]);

    const totalFundingReceived =
      investmentResult[0]?.totalAmount || 0;

    return res.json({
      stats: {
        totalUsers,
        totalEntrepreneurs,
        totalInvestors,

        totalIdeas,
        pendingIdeas,
        verifiedIdeas,
        rejectedIdeas,

        pendingDocuments,

        totalInvestments,
        confirmedInvestments,

        totalFundingReceived,
      },
    });
  } catch (error) {
    console.error("Admin dashboard error:", error);

    return res.status(500).json({
      message: "Failed to load admin dashboard.",
    });
  }
}

// =====================================================
// GET ALL BUSINESS IDEAS
// =====================================================

export async function getAllIdeas(req, res) {
  try {
    const { status, search } = req.query;

    const filter = {};

    if (
      status &&
      ["PENDING", "VERIFIED", "REJECTED"].includes(status)
    ) {
      filter.verificationStatus = status;
    }

    if (search) {
      filter.$or = [
        {
          title: {
            $regex: search,
            $options: "i",
          },
        },
        {
          companyName: {
            $regex: search,
            $options: "i",
          },
        },
        {
          category: {
            $regex: search,
            $options: "i",
          },
        },
      ];
    }

    const ideas = await BusinessIdea.find(filter)
      .populate(
        "entrepreneur",
        "name email phone location"
      )
      .populate(
        "verifiedBy",
        "name email"
      )
      .sort({
        createdAt: -1,
      });

    return res.json({
      ideas,
      count: ideas.length,
    });
  } catch (error) {
    console.error("Admin get ideas error:", error);

    return res.status(500).json({
      message: "Failed to load business ideas.",
    });
  }
}

// =====================================================
// GET SINGLE BUSINESS IDEA
// =====================================================

export async function getIdeaDetails(req, res) {
  try {
    const { id } = req.params;

    const idea = await BusinessIdea.findById(id)
      .populate(
        "entrepreneur",
        "name email phone location verificationStatus isVerified"
      )
      .populate(
        "verifiedBy",
        "name email"
      );

    if (!idea) {
      return res.status(404).json({
        message: "Business idea not found.",
      });
    }

    const documents = await VerificationDocument.find({
      businessIdea: id,
    })
      .select(
        "_id documentType originalName mimeType fileSize status adminComment reviewedBy reviewedAt createdAt"
      )
      .populate(
        "reviewedBy",
        "name email"
      )
      .sort({
        createdAt: -1,
      });

    return res.json({
      idea,
      documents,
    });
  } catch (error) {
    console.error("Admin idea details error:", error);

    return res.status(500).json({
      message: "Failed to load idea details.",
    });
  }
}

// =====================================================
// VERIFY BUSINESS IDEA
// =====================================================

export async function verifyIdea(req, res) {
  try {
    const { id } = req.params;

    const idea = await BusinessIdea.findById(id);

    if (!idea) {
      return res.status(404).json({
        message: "Business idea not found.",
      });
    }

    // Check whether required documents have been
    // accepted before verifying the business idea.
    const requiredDocuments =
      await VerificationDocument.find({
        businessIdea: id,
        documentType: {
          $in: [
            "GOVERNMENT_ID",
            "PITCH_DECK",
          ],
        },
      });

    const hasGovernmentId =
      requiredDocuments.some(
        (doc) =>
          doc.documentType === "GOVERNMENT_ID" &&
          doc.status === "ACCEPTED"
      );

    const hasPitchDeck =
      requiredDocuments.some(
        (doc) =>
          doc.documentType === "PITCH_DECK" &&
          doc.status === "ACCEPTED"
      );

    if (!hasGovernmentId) {
      return res.status(400).json({
        message:
          "Government ID must be accepted before verifying this business idea.",
      });
    }

    if (!hasPitchDeck) {
      return res.status(400).json({
        message:
          "Pitch deck must be accepted before verifying this business idea.",
      });
    }

    // Update idea verification status
    idea.verificationStatus = "VERIFIED";

    idea.verificationComment =
      req.body.comment || "";

    idea.verifiedBy = req.user._id;

    idea.verifiedAt = new Date();

    await idea.save();

    // Notify entrepreneur AFTER successful update
    await createNotification({
      recipient: idea.entrepreneur,
      sender: req.user._id,
      type: "IDEA_VERIFIED",
      title: "Business idea verified",
      message: `Your business idea "${idea.title}" has been verified by CONNECTFUND.`,
      relatedIdea: idea._id,
      actionUrl: `/entrepreneur`,
    });

    return res.json({
      message:
        "Business idea verified successfully.",
      idea,
    });
  } catch (error) {
    console.error("Verify idea error:", error);

    return res.status(500).json({
      message:
        "Failed to verify business idea.",
    });
  }
}

// =====================================================
// REJECT BUSINESS IDEA
// =====================================================

export async function rejectIdea(req, res) {
  try {
    const { id } = req.params;

    const { comment } = req.body;

    if (!comment?.trim()) {
      return res.status(400).json({
        message:
          "A rejection reason is required.",
      });
    }

    const idea = await BusinessIdea.findById(id);

    if (!idea) {
      return res.status(404).json({
        message: "Business idea not found.",
      });
    }

    idea.verificationStatus = "REJECTED";

    idea.verificationComment = comment.trim();

    idea.verifiedBy = req.user._id;

    idea.verifiedAt = new Date();

    await idea.save();

    // Notify entrepreneur AFTER successful rejection
    await createNotification({
      recipient: idea.entrepreneur,
      sender: req.user._id,
      type: "IDEA_REJECTED",
      title: "Business idea rejected",
      message: `Your business idea "${idea.title}" was not approved. Reason: ${comment.trim()}`,
      relatedIdea: idea._id,
      actionUrl: `/entrepreneur`,
    });

    return res.json({
      message:
        "Business idea rejected.",
      idea,
    });
  } catch (error) {
    console.error("Reject idea error:", error);

    return res.status(500).json({
      message:
        "Failed to reject business idea.",
    });
  }
}

// =====================================================
// GET ALL VERIFICATION DOCUMENTS
// =====================================================

export async function getAllDocuments(req, res) {
  try {
    const {
      status,
      documentType,
    } = req.query;

    const filter = {};

    if (
      status &&
      [
        "PENDING",
        "ACCEPTED",
        "REJECTED",
      ].includes(status)
    ) {
      filter.status = status;
    }

    if (documentType) {
      filter.documentType = documentType;
    }

    const documents =
      await VerificationDocument.find(filter)
        .populate(
          "businessIdea",
          "title companyName verificationStatus"
        )
        .populate(
          "entrepreneur",
          "name email phone"
        )
        .populate(
          "reviewedBy",
          "name email"
        )
        .select(
          "_id businessIdea entrepreneur documentType originalName mimeType fileSize status adminComment reviewedBy reviewedAt createdAt"
        )
        .sort({
          createdAt: -1,
        });

    return res.json({
      documents,
      count: documents.length,
    });
  } catch (error) {
    console.error(
      "Admin documents error:",
      error
    );

    return res.status(500).json({
      message:
        "Failed to load verification documents.",
    });
  }
}

// =====================================================
// GET SINGLE DOCUMENT DETAILS
// =====================================================

export async function getDocumentDetails(req, res) {
  try {
    const { id } = req.params;

    const document =
      await VerificationDocument.findById(id)
        .populate(
          "businessIdea",
          "title companyName verificationStatus"
        )
        .populate(
          "entrepreneur",
          "name email phone location"
        )
        .populate(
          "reviewedBy",
          "name email"
        )
        .select(
          "_id businessIdea entrepreneur documentType originalName storagePath mimeType fileSize status adminComment reviewedBy reviewedAt createdAt"
        );

    if (!document) {
      return res.status(404).json({
        message:
          "Verification document not found.",
      });
    }

    return res.json({
      document,
    });
  } catch (error) {
    console.error(
      "Admin document details error:",
      error
    );

    return res.status(500).json({
      message:
        "Failed to load document details.",
    });
  }
}

// =====================================================
// ACCEPT DOCUMENT
// =====================================================

export async function acceptDocument(req, res) {
  try {
    const { id } = req.params;

    const document =
      await VerificationDocument.findById(id);

    if (!document) {
      return res.status(404).json({
        message:
          "Verification document not found.",
      });
    }

    document.status = "ACCEPTED";

    document.adminComment =
      req.body.comment || "";

    document.reviewedBy =
      req.user._id;

    document.reviewedAt =
      new Date();

    await document.save();

    // Notify entrepreneur
    await createNotification({
      recipient: document.entrepreneur,
      sender: req.user._id,
      type: "DOCUMENT_ACCEPTED",
      title: "Verification document accepted",
      message: `Your ${document.documentType
        .replaceAll("_", " ")
        .toLowerCase()} has been accepted by CONNECTFUND.`,
      relatedIdea: document.businessIdea,
      actionUrl: `/entrepreneur/verification/${document.businessIdea}`,
    });

    return res.json({
      message:
        "Verification document accepted.",
      document,
    });
  } catch (error) {
    console.error(
      "Accept document error:",
      error
    );

    return res.status(500).json({
      message:
        "Failed to accept document.",
    });
  }
}

// =====================================================
// REJECT DOCUMENT
// =====================================================

export async function rejectDocument(req, res) {
  try {
    const { id } = req.params;

    const { comment } = req.body;

    if (!comment?.trim()) {
      return res.status(400).json({
        message:
          "A rejection reason is required.",
      });
    }

    const document =
      await VerificationDocument.findById(id);

    if (!document) {
      return res.status(404).json({
        message:
          "Verification document not found.",
      });
    }

    document.status = "REJECTED";

    document.adminComment =
      comment.trim();

    document.reviewedBy =
      req.user._id;

    document.reviewedAt =
      new Date();

    await document.save();

    // Notify entrepreneur
    await createNotification({
      recipient: document.entrepreneur,
      sender: req.user._id,
      type: "DOCUMENT_REJECTED",
      title: "Verification document rejected",
      message: `Your ${document.documentType
        .replaceAll("_", " ")
        .toLowerCase()} was rejected. Reason: ${comment.trim()}`,
      relatedIdea: document.businessIdea,
      actionUrl: `/entrepreneur/verification/${document.businessIdea}`,
    });

    return res.json({
      message:
        "Verification document rejected.",
      document,
    });
  } catch (error) {
    console.error(
      "Reject document error:",
      error
    );

    return res.status(500).json({
      message:
        "Failed to reject document.",
    });
  }
}

// =====================================================
// GET PRIVATE DOCUMENT FILE
// =====================================================

export async function getDocumentFile(req, res) {
  try {
    const { id } = req.params;

    const document =
      await VerificationDocument.findById(id);

    if (!document) {
      return res.status(404).json({
        message:
          "Verification document not found.",
      });
    }

    if (
      !document.storagePath ||
      !fs.existsSync(document.storagePath)
    ) {
      return res.status(404).json({
        message:
          "Document file not found on server.",
      });
    }

    res.setHeader(
      "Content-Type",
      document.mimeType
    );

    res.setHeader(
      "Content-Disposition",
      `inline; filename="${encodeURIComponent(
        document.originalName
      )}"`
    );

    return res.sendFile(
      document.storagePath
    );
  } catch (error) {
    console.error(
      "Get document file error:",
      error
    );

    return res.status(500).json({
      message:
        "Failed to open document.",
    });
  }
}

// =====================================================
// GET ALL USERS
// =====================================================

export async function getAllUsers(req, res) {
  try {
    const {
      role,
      search,
      active,
    } = req.query;

    const filter = {};

    if (
      role &&
      [
        "entrepreneur",
        "investor",
        "admin",
      ].includes(role)
    ) {
      filter.role = role;
    }

    if (active === "true") {
      filter.isActive = true;
    }

    if (active === "false") {
      filter.isActive = false;
    }

    if (search) {
      filter.$or = [
        {
          name: {
            $regex: search,
            $options: "i",
          },
        },
        {
          email: {
            $regex: search,
            $options: "i",
          },
        },
        {
          phone: {
            $regex: search,
            $options: "i",
          },
        },
      ];
    }

    const users = await User.find(filter)
      .select("-passwordHash")
      .sort({
        createdAt: -1,
      });

    return res.json({
      users,
      count: users.length,
    });
  } catch (error) {
    console.error(
      "Admin users error:",
      error
    );

    return res.status(500).json({
      message:
        "Failed to load users.",
    });
  }
}

// =====================================================
// GET SINGLE USER
// =====================================================

export async function getUserDetails(req, res) {
  try {
    const { id } = req.params;

    const user =
      await User.findById(id)
        .select("-passwordHash");

    if (!user) {
      return res.status(404).json({
        message:
          "User not found.",
      });
    }

    const ideas =
      await BusinessIdea.find({
        entrepreneur: id,
      })
        .select(
          "title companyName category fundingRequired amountRaised equityOffered verificationStatus fundingStatus createdAt"
        )
        .sort({
          createdAt: -1,
        });

    const investments =
      await Investment.find({
        $or: [
          {
            investor: id,
          },
          {
            entrepreneur: id,
          },
        ],
      })
        .populate(
          "businessIdea",
          "title companyName"
        )
        .select(
          "investor entrepreneur businessIdea amount equityPercentage status paymentStatus createdAt"
        )
        .sort({
          createdAt: -1,
        });

    return res.json({
      user,
      ideas,
      investments,
    });
  } catch (error) {
    console.error(
      "Admin user details error:",
      error
    );

    return res.status(500).json({
      message:
        "Failed to load user details.",
    });
  }
}