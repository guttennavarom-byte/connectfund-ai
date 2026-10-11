import fs from "fs";
import path from "path";

import BusinessIdea from "../models/BusinessIdea.js";
import VerificationDocument from "../models/VerificationDocument.js";

// =====================================================
// UPLOAD VERIFICATION DOCUMENT
// =====================================================
export async function uploadVerificationDocument(req, res) {
  try {
    const { ideaId } = req.params;
    const { documentType } = req.body;

    if (!req.file) {
      return res.status(400).json({
        message: "Please upload a document.",
      });
    }

    const allowedDocumentTypes = [
      "GOVERNMENT_ID",
      "BUSINESS_REGISTRATION",
      "ADDRESS_PROOF",
      "PITCH_DECK",
      "OTHER",
    ];

    if (!allowedDocumentTypes.includes(documentType)) {
      // Delete uploaded file if document type is invalid
      if (req.file.path && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }

      return res.status(400).json({
        message: "Invalid document type.",
      });
    }

    // Find the business idea
    const idea = await BusinessIdea.findById(ideaId);

    if (!idea) {
      if (req.file.path && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }

      return res.status(404).json({
        message: "Business idea not found.",
      });
    }

    // Make sure entrepreneur owns this idea
    if (idea.entrepreneur.toString() !== req.user._id.toString()) {
      if (req.file.path && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }

      return res.status(403).json({
        message: "You are not authorized to upload documents for this idea.",
      });
    }

    // Create verification document
    const document = await VerificationDocument.create({
      businessIdea: idea._id,
      entrepreneur: req.user._id,
      documentType,
      originalName: req.file.originalname,
      storagePath: req.file.path,
      mimeType: req.file.mimetype,
      fileSize: req.file.size,
      status: "PENDING",
      adminComment: "",
      reviewedBy: null,
      reviewedAt: null,
    });

    // Uploading a new document means verification needs to be reviewed again
    idea.verificationStatus = "PENDING";
    idea.verificationComment = "";
    idea.verifiedBy = null;
    idea.verifiedAt = null;

    await idea.save();

    return res.status(201).json({
      message: "Verification document uploaded successfully.",
      document: {
        _id: document._id,
        documentType: document.documentType,
        originalName: document.originalName,
        status: document.status,
        createdAt: document.createdAt,
      },
    });
  } catch (error) {
    console.error("Upload verification document error:", error);

    // Remove uploaded file if database operation failed
    if (req.file?.path && fs.existsSync(req.file.path)) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (fileError) {
        console.error("Could not delete uploaded file:", fileError);
      }
    }

    return res.status(500).json({
      message: "Failed to upload verification document.",
      error: error.message,
    });
  }
}

// =====================================================
// GET MY VERIFICATION DOCUMENTS
// =====================================================
export async function getMyVerificationDocuments(req, res) {
  try {
    const { ideaId } = req.params;

    const idea = await BusinessIdea.findById(ideaId);

    if (!idea) {
      return res.status(404).json({
        message: "Business idea not found.",
      });
    }

    // Only the entrepreneur who owns the idea can access this
    if (idea.entrepreneur.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: "You are not authorized to view these documents.",
      });
    }

    const documents = await VerificationDocument.find({
      businessIdea: ideaId,
      entrepreneur: req.user._id,
    })
      .select(
        "_id documentType originalName status adminComment createdAt reviewedAt"
      )
      .sort({ createdAt: -1 });

    return res.status(200).json({
      idea: {
        _id: idea._id,
        verificationStatus: idea.verificationStatus,
        verificationComment: idea.verificationComment || "",
      },
      documents,
    });
  } catch (error) {
    console.error("Get verification documents error:", error);

    return res.status(500).json({
      message: "Failed to load verification documents.",
      error: error.message,
    });
  }
}

// =====================================================
// DELETE VERIFICATION DOCUMENT
// =====================================================
export async function deleteVerificationDocument(req, res) {
  try {
    const { documentId } = req.params;

    const document = await VerificationDocument.findById(documentId);

    if (!document) {
      return res.status(404).json({
        message: "Verification document not found.",
      });
    }

    // Only owner can delete their document
    if (document.entrepreneur.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: "You are not authorized to delete this document.",
      });
    }

    // Accepted documents should not be deleted by entrepreneur
    if (document.status === "ACCEPTED") {
      return res.status(400).json({
        message:
          "Accepted verification documents cannot be deleted. Contact admin if changes are required.",
      });
    }

    // Delete physical file
    if (document.storagePath && fs.existsSync(document.storagePath)) {
      try {
        fs.unlinkSync(document.storagePath);
      } catch (fileError) {
        console.error("Could not delete physical file:", fileError);
      }
    }

    // Delete database record
    await VerificationDocument.findByIdAndDelete(documentId);

    return res.status(200).json({
      message: "Verification document deleted successfully.",
    });
  } catch (error) {
    console.error("Delete verification document error:", error);

    return res.status(500).json({
      message: "Failed to delete verification document.",
      error: error.message,
    });
  }
}