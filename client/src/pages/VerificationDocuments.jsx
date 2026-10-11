import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Upload,
  FileCheck2,
  Clock3,
  XCircle,
  CheckCircle2,
  Trash2,
} from "lucide-react";

import api from "../services/api";

const documentTypes = [
  {
    value: "GOVERNMENT_ID",
    label: "Government ID Proof",
    description:
      "Aadhaar, PAN, Passport, Driving Licence, etc.",
    required: true,
  },
  {
    value: "BUSINESS_REGISTRATION",
    label: "Business Registration",
    description:
      "Company/startup registration document.",
    required: false,
  },
  {
    value: "ADDRESS_PROOF",
    label: "Address Proof",
    description:
      "Proof of business or registered address.",
    required: false,
  },
  {
    value: "PITCH_DECK",
    label: "Pitch Deck",
    description:
      "Your presentation for potential investors.",
    required: true,
  },
  {
    value: "OTHER",
    label: "Other Supporting Document",
    description:
      "Any additional supporting document.",
    required: false,
  },
];

export default function VerificationDocuments() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [documents, setDocuments] = useState([]);

  const [verificationStatus, setVerificationStatus] =
    useState("PENDING");

  const [verificationComment, setVerificationComment] =
    useState("");

  const [selectedType, setSelectedType] =
    useState("GOVERNMENT_ID");

  const [selectedFile, setSelectedFile] =
    useState(null);

  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // =====================================================
  // LOAD VERIFICATION DOCUMENTS
  // =====================================================

  useEffect(() => {
    if (id) {
      loadDocuments();
    }
  }, [id]);

  async function loadDocuments() {
    try {
      setLoading(true);
      setError("");

      // IMPORTANT:
      // Backend route:
      // GET /api/verification/:ideaId

      const response = await api.get(
        `/verification/${id}`
      );

      setDocuments(response.data.documents || []);

      // Backend sends these inside response.data.idea
      setVerificationStatus(
        response.data.idea?.verificationStatus ||
          "PENDING"
      );

      setVerificationComment(
        response.data.idea?.verificationComment ||
          ""
      );
    } catch (err) {
      console.error(
        "Load verification documents error:",
        err
      );

      setError(
        err.response?.data?.message ||
          "Unable to load verification documents."
      );
    } finally {
      setLoading(false);
    }
  }

  // =====================================================
  // UPLOAD DOCUMENT
  // =====================================================

  async function handleUpload(event) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!selectedFile) {
      setError("Please select a file.");
      return;
    }

    // Frontend file size validation
    if (selectedFile.size > 10 * 1024 * 1024) {
      setError(
        "File size must be less than or equal to 10 MB."
      );
      return;
    }

    // Backend currently accepts only:
    // PDF, JPG, PNG
    const allowedTypes = [
      "application/pdf",
      "image/jpeg",
      "image/png",
    ];

    if (!allowedTypes.includes(selectedFile.type)) {
      setError(
        "Only PDF, JPG and PNG files are allowed."
      );
      return;
    }

    const formData = new FormData();

    formData.append(
      "document",
      selectedFile
    );

    formData.append(
      "documentType",
      selectedType
    );

    try {
      setUploading(true);

      // IMPORTANT:
      // Backend route:
      // POST /api/verification/:ideaId/upload

      await api.post(
        `/verification/${id}/upload`,
        formData
      );

      setSuccess(
        "Document uploaded successfully. It is now waiting for admin verification."
      );

      setSelectedFile(null);

      // Reset the file input
      event.target.reset();

      // Reload documents
      await loadDocuments();
    } catch (err) {
      console.error(
        "Upload verification document error:",
        err
      );

      setError(
        err.response?.data?.message ||
          "Failed to upload document."
      );
    } finally {
      setUploading(false);
    }
  }

  // =====================================================
  // DELETE DOCUMENT
  // =====================================================

  async function handleDelete(documentId) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this document?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setDeletingId(documentId);
      setError("");
      setSuccess("");

      // IMPORTANT:
      // Backend route:
      // DELETE /api/verification/document/:documentId

      await api.delete(
        `/verification/document/${documentId}`
      );

      setSuccess(
        "Document deleted successfully."
      );

      await loadDocuments();
    } catch (err) {
      console.error(
        "Delete verification document error:",
        err
      );

      setError(
        err.response?.data?.message ||
          "Failed to delete document."
      );
    } finally {
      setDeletingId(null);
    }
  }

  // =====================================================
  // STATUS BADGE
  // =====================================================

  function statusBadge(status) {
    if (status === "ACCEPTED") {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-3 py-1 text-xs font-bold text-green-700">
          <CheckCircle2 size={14} />
          Accepted
        </span>
      );
    }

    if (status === "REJECTED") {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-red-700">
          <XCircle size={14} />
          Rejected
        </span>
      );
    }

    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-orange-50 px-3 py-1 text-xs font-bold text-orange-700">
        <Clock3 size={14} />
        Pending
      </span>
    );
  }

  // =====================================================
  // PAGE
  // =====================================================

  return (
    <main className="min-h-screen bg-[#f8f5ef] px-5 py-10">
      <div className="mx-auto max-w-5xl">

        {/* BACK BUTTON */}
        <button
          onClick={() =>
            navigate("/entrepreneur")
          }
          className="mb-6 flex items-center gap-2 text-sm font-bold text-black/50 hover:text-black"
        >
          <ArrowLeft size={16} />
          Back to dashboard
        </button>

        {/* HEADER */}
        <div className="mb-8">
          <p className="text-xs font-black uppercase tracking-[0.2em] text-orange-500">
            CONNECTFUND verification
          </p>

          <h1 className="mt-2 text-4xl font-black">
            Verify your business
          </h1>

          <p className="mt-3 max-w-2xl text-black/55">
            Upload the required documents so our
            admin team can verify your business
            before investors can fund it.
          </p>
        </div>

        {/* VERIFICATION STATUS */}
        <div className="mb-8 rounded-2xl border border-orange-200 bg-orange-50 p-5">
          <div className="flex gap-4">
            <FileCheck2
              className="mt-1 text-orange-600"
              size={24}
            />

            <div>
              <h3 className="font-black">
                Verification status:{" "}
                {verificationStatus}
              </h3>

              {verificationComment && (
                <p className="mt-2 text-sm text-gray-700">
                  <strong>
                    Admin comment:
                  </strong>{" "}
                  {verificationComment}
                </p>
              )}

              <p className="mt-2 text-sm text-gray-600">
                Your verification documents are
                private. They are not visible to
                investors or other users.
              </p>
            </div>
          </div>
        </div>

        {/* ERROR */}
        {error && (
          <div className="mb-5 rounded-2xl bg-red-50 p-4 text-sm font-semibold text-red-700">
            {error}
          </div>
        )}

        {/* SUCCESS */}
        {success && (
          <div className="mb-5 rounded-2xl bg-green-50 p-4 text-sm font-semibold text-green-700">
            {success}
          </div>
        )}

        {/* UPLOAD FORM */}
        <form
          onSubmit={handleUpload}
          className="mb-8 rounded-[2rem] border border-black/10 bg-white p-7 shadow-sm"
        >
          <h2 className="text-2xl font-black">
            Upload document
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            PDF, JPG or PNG. Maximum 10 MB.
          </p>

          <div className="mt-6 grid gap-4 md:grid-cols-2">

            {/* DOCUMENT TYPE */}
            <select
              className="input"
              value={selectedType}
              onChange={(e) =>
                setSelectedType(
                  e.target.value
                )
              }
            >
              {documentTypes.map(
                (doc) => (
                  <option
                    key={doc.value}
                    value={doc.value}
                  >
                    {doc.label}
                    {doc.required
                      ? " *"
                      : ""}
                  </option>
                )
              )}
            </select>

            {/* FILE */}
            <input
              className="input"
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={(e) =>
                setSelectedFile(
                  e.target.files?.[0] ||
                    null
                )
              }
              required
            />
          </div>

          <p className="mt-3 text-xs text-gray-500">
            {
              documentTypes.find(
                (doc) =>
                  doc.value ===
                  selectedType
              )?.description
            }
          </p>

          {/* SELECTED FILE */}
          {selectedFile && (
            <div className="mt-4 rounded-xl bg-gray-50 p-3 text-sm">
              <span className="font-semibold">
                Selected:
              </span>{" "}
              {selectedFile.name}
            </div>
          )}

          <button
            type="submit"
            disabled={uploading}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-black px-5 py-3 font-bold text-white transition hover:bg-orange-500 hover:text-black disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Upload size={18} />

            {uploading
              ? "Uploading..."
              : "Upload Document"}
          </button>
        </form>

        {/* SUBMITTED DOCUMENTS */}
        <section className="rounded-[2rem] border border-black/10 bg-white p-7 shadow-sm">

          <h2 className="text-2xl font-black">
            Submitted documents
          </h2>

          {loading ? (
            <div className="py-10 text-center">
              <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-orange-500 border-t-transparent" />
            </div>
          ) : documents.length === 0 ? (
            <div className="py-10 text-center text-gray-500">
              No documents uploaded yet.
            </div>
          ) : (
            <div className="mt-6 space-y-3">

              {documents.map(
                (document) => (
                  <div
                    key={
                      document._id
                    }
                    className="flex flex-col gap-4 rounded-2xl border border-gray-100 p-5 md:flex-row md:items-center md:justify-between"
                  >

                    {/* DOCUMENT INFO */}
                    <div>
                      <p className="font-bold">
                        {
                          document.originalName
                        }
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        {
                          document.documentType
                        }
                      </p>

                      {document.adminComment && (
                        <p className="mt-2 text-sm text-gray-600">
                          <strong>
                            Admin:
                          </strong>{" "}
                          {
                            document.adminComment
                          }
                        </p>
                      )}
                    </div>

                    {/* STATUS + DELETE */}
                    <div className="flex items-center gap-3">

                      {statusBadge(
                        document.status
                      )}

                      {/* Accepted documents cannot
                          be deleted according to backend */}
                      {document.status !==
                        "ACCEPTED" && (
                        <button
                          type="button"
                          disabled={
                            deletingId ===
                            document._id
                          }
                          onClick={() =>
                            handleDelete(
                              document._id
                            )
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-50 disabled:opacity-50"
                        >
                          <Trash2
                            size={14}
                          />

                          {deletingId ===
                          document._id
                            ? "Deleting..."
                            : "Delete"}
                        </button>
                      )}
                    </div>

                  </div>
                )
              )}

            </div>
          )}
        </section>

      </div>
    </main>
  );
}