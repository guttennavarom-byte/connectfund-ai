import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  FileText,
  User,
  Building2,
  CheckCircle2,
  XCircle,
  Clock3,
  AlertCircle,
  RefreshCw,
  ExternalLink,
  ShieldCheck,
  MapPin,
  CalendarDays,
} from "lucide-react";

import api from "../../services/api";

export default function AdminDocumentViewer() {
  const { id } = useParams();

  const [document, setDocument] = useState(null);

  const [loading, setLoading] = useState(true);

  const [actionLoading, setActionLoading] = useState(false);

  const [error, setError] = useState("");

  const [actionError, setActionError] = useState("");

  const [showRejectBox, setShowRejectBox] =
    useState(false);

  const [rejectComment, setRejectComment] =
    useState("");

  async function loadDocument() {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        `/admin/documents/${id}`
      );

      setDocument(
        response.data.document || null
      );
    } catch (err) {
      console.error(
        "Failed to load document:",
        err
      );

      setError(
        err.response?.data?.message ||
          "Failed to load document details."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDocument();
  }, [id]);

  function formatDate(date) {
    if (!date) return "—";

    return new Date(date).toLocaleString(
      "en-IN",
      {
        dateStyle: "medium",
        timeStyle: "short",
      }
    );
  }

  function formatFileSize(bytes) {
    if (!bytes) return "Unknown";

    if (bytes < 1024) {
      return `${bytes} B`;
    }

    if (bytes < 1024 * 1024) {
      return `${(
        bytes / 1024
      ).toFixed(1)} KB`;
    }

    return `${(
      bytes /
      (1024 * 1024)
    ).toFixed(1)} MB`;
  }

  function getStatusStyle(status) {
    if (status === "ACCEPTED") {
      return `
        border-green-200
        bg-green-50
        text-green-700
      `;
    }

    if (status === "REJECTED") {
      return `
        border-red-200
        bg-red-50
        text-red-700
      `;
    }

    return `
      border-orange-200
      bg-orange-50
      text-orange-700
    `;
  }

  async function handleAccept() {
    const confirmed = window.confirm(
      "Are you sure you want to accept this document?"
    );

    if (!confirmed) return;

    try {
      setActionLoading(true);
      setActionError("");

      const response = await api.patch(
        `/admin/documents/${id}/accept`
      );

      setDocument(
        response.data.document
      );

      await loadDocument();
    } catch (err) {
      console.error(
        "Failed to accept document:",
        err
      );

      setActionError(
        err.response?.data?.message ||
          "Failed to accept document."
      );
    } finally {
      setActionLoading(false);
    }
  }

  async function handleReject() {
    if (!rejectComment.trim()) {
      setActionError(
        "Please provide a rejection reason."
      );

      return;
    }

    try {
      setActionLoading(true);
      setActionError("");

      const response = await api.patch(
        `/admin/documents/${id}/reject`,
        {
          comment:
            rejectComment.trim(),
        }
      );

      setDocument(
        response.data.document
      );

      setShowRejectBox(false);

      setRejectComment("");

      await loadDocument();
    } catch (err) {
      console.error(
        "Failed to reject document:",
        err
      );

      setActionError(
        err.response?.data?.message ||
          "Failed to reject document."
      );
    } finally {
      setActionLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="
        min-h-screen
        bg-cf-cream
        px-5
        py-10
      ">
        <div className="
          mx-auto
          max-w-6xl
        ">
          <div className="
            h-8
            w-56
            animate-pulse
            rounded-lg
            bg-black/10
          " />

          <div className="
            mt-6
            h-[500px]
            animate-pulse
            rounded-3xl
            bg-white
          " />
        </div>
      </div>
    );
  }

  if (error || !document) {
    return (
      <div className="
        min-h-screen
        bg-cf-cream
        px-5
        py-10
      ">
        <div className="
          mx-auto
          max-w-4xl
        ">
          <Link
            to="/admin/documents"
            className="
              inline-flex
              items-center
              gap-2
              text-sm
              font-bold
              text-black/50
              hover:text-black
            "
          >
            <ArrowLeft size={17} />

            Back to Documents
          </Link>

          <div className="
            mt-6
            rounded-3xl
            border
            border-red-200
            bg-red-50
            p-6
            text-red-700
          ">
            <div className="
              flex
              items-center
              gap-3
              font-bold
            ">
              <AlertCircle size={20} />

              {error ||
                "Document not found."}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const isPending =
    document.status === "PENDING";

  const isAccepted =
    document.status === "ACCEPTED";

  const isRejected =
    document.status === "REJECTED";

  /*
    The backend route is protected by:
    protect + adminOnly

    Therefore the document itself remains
    private and only an authenticated admin
    can request it.
  */
  const documentFileUrl =
    `${
      import.meta.env.VITE_API_URL ||
      "http://localhost:5000/api"
    }/admin/documents/${id}/file`;

  return (
    <div className="
      min-h-screen
      bg-cf-cream
      text-black
    ">
      {/* HEADER */}

      <header className="
        sticky
        top-0
        z-30
        border-b
        border-black/10
        bg-cf-cream/95
        backdrop-blur
      ">
        <div className="
          mx-auto
          flex
          max-w-7xl
          items-center
          justify-between
          gap-4
          px-5
          py-4
        ">
          <div>
            <Link
              to="/admin/documents"
              className="
                inline-flex
                items-center
                gap-2
                text-sm
                font-bold
                text-black/50
                hover:text-black
              "
            >
              <ArrowLeft size={16} />

              Verification Documents
            </Link>

            <h1 className="
              mt-2
              text-2xl
              font-black
              md:text-3xl
            ">
              Document Review
            </h1>
          </div>

          <button
            onClick={loadDocument}
            disabled={loading}
            className="
              flex
              items-center
              gap-2
              rounded-2xl
              border
              border-black/10
              bg-white
              px-4
              py-3
              text-sm
              font-bold
              shadow-sm
              hover:border-black/20
              disabled:opacity-50
            "
          >
            <RefreshCw
              size={17}
              className={
                loading
                  ? "animate-spin"
                  : ""
              }
            />

            Refresh
          </button>
        </div>
      </header>

      <main className="
        mx-auto
        max-w-7xl
        px-5
        py-7
      ">
        {/* DOCUMENT HEADER */}

        <div className="
          rounded-3xl
          border
          border-black/10
          bg-white
          p-6
          shadow-sm
        ">
          <div className="
            flex
            flex-col
            gap-5
            lg:flex-row
            lg:items-start
            lg:justify-between
          ">
            <div className="
              flex
              items-start
              gap-4
            ">
              <div className="
                rounded-2xl
                bg-cf-cream
                p-4
              ">
                <FileText size={30} />
              </div>

              <div>
                <p className="
                  text-xs
                  font-black
                  uppercase
                  tracking-[0.18em]
                  text-cf-orange
                ">
                  {document.documentType}
                </p>

                <h2 className="
                  mt-2
                  break-all
                  text-2xl
                  font-black
                ">
                  {document.originalName}
                </h2>

                <div className="
                  mt-3
                  flex
                  flex-wrap
                  gap-x-5
                  gap-y-2
                  text-xs
                  text-black/45
                ">
                  <span>
                    {document.mimeType}
                  </span>

                  <span>
                    {formatFileSize(
                      document.fileSize
                    )}
                  </span>

                  <span>
                    Uploaded{" "}
                    {formatDate(
                      document.createdAt
                    )}
                  </span>
                </div>
              </div>
            </div>

            <div
              className={`
                self-start
                rounded-full
                border
                px-4
                py-2
                text-sm
                font-black
                ${getStatusStyle(
                  document.status
                )}
              `}
            >
              {document.status}
            </div>
          </div>

          {document.adminComment && (
            <div className="
              mt-6
              rounded-2xl
              bg-cf-cream
              p-4
            ">
              <p className="
                text-xs
                font-black
                uppercase
                tracking-wider
                text-black/40
              ">
                Admin Comment
              </p>

              <p className="
                mt-2
                text-sm
                font-semibold
                text-black/70
              ">
                {document.adminComment}
              </p>
            </div>
          )}
        </div>

        {/* ERROR */}

        {actionError && (
          <div className="
            mt-5
            flex
            items-center
            gap-3
            rounded-2xl
            border
            border-red-200
            bg-red-50
            p-4
            text-sm
            font-semibold
            text-red-700
          ">
            <AlertCircle size={19} />

            {actionError}
          </div>
        )}

        {/* MAIN GRID */}

        <div className="
          mt-6
          grid
          gap-6
          xl:grid-cols-[1fr_380px]
        ">
          {/* DOCUMENT PREVIEW */}

          <section className="
            overflow-hidden
            rounded-3xl
            border
            border-black/10
            bg-white
          ">
            <div className="
              flex
              items-center
              justify-between
              gap-3
              border-b
              border-black/10
              px-5
              py-4
            ">
              <div>
                <h2 className="
                  font-black
                ">
                  Document Preview
                </h2>

                <p className="
                  mt-1
                  text-xs
                  text-black/45
                ">
                  Private admin-only document
                </p>
              </div>

              <a
                href={documentFileUrl}
                target="_blank"
                rel="noreferrer"
                className="
                  flex
                  items-center
                  gap-2
                  rounded-xl
                  bg-black
                  px-3
                  py-2
                  text-xs
                  font-black
                  text-white
                  hover:bg-cf-orange
                  hover:text-black
                "
              >
                <ExternalLink size={15} />

                Open
              </a>
            </div>

            <div className="
              min-h-[650px]
              bg-black/[0.03]
              p-4
              md:p-6
            ">
              {document.mimeType ===
                "application/pdf" ? (
                <iframe
                  src={documentFileUrl}
                  title={
                    document.originalName
                  }
                  className="
                    h-[700px]
                    w-full
                    rounded-2xl
                    border
                    border-black/10
                    bg-white
                  "
                />
              ) : document.mimeType?.startsWith(
                  "image/"
                ) ? (
                <div className="
                  flex
                  min-h-[650px]
                  items-center
                  justify-center
                  rounded-2xl
                  border
                  border-black/10
                  bg-white
                  p-4
                ">
                  <img
                    src={documentFileUrl}
                    alt={
                      document.originalName
                    }
                    className="
                      max-h-[700px]
                      max-w-full
                      rounded-xl
                      object-contain
                    "
                  />
                </div>
              ) : (
                <div className="
                  flex
                  min-h-[650px]
                  flex-col
                  items-center
                  justify-center
                  rounded-2xl
                  border
                  border-black/10
                  bg-white
                  p-8
                  text-center
                ">
                  <FileText
                    size={55}
                    className="
                      text-black/20
                    "
                  />

                  <h3 className="
                    mt-4
                    font-black
                  ">
                    Preview unavailable
                  </h3>

                  <p className="
                    mt-2
                    max-w-md
                    text-sm
                    leading-6
                    text-black/45
                  ">
                    This file type cannot be
                    displayed directly in the
                    browser.
                  </p>

                  <a
                    href={documentFileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="
                      mt-5
                      rounded-2xl
                      bg-black
                      px-5
                      py-3
                      text-sm
                      font-black
                      text-white
                      hover:bg-cf-orange
                      hover:text-black
                    "
                  >
                    Open Document
                  </a>
                </div>
              )}
            </div>
          </section>

          {/* DETAILS / ACTIONS */}

          <aside className="
            space-y-5
          ">
            {/* BUSINESS */}

            <InfoSection
              icon={<Building2 size={19} />}
              title="Business Idea"
            >
              <InfoItem
                label="Title"
                value={
                  document.businessIdea
                    ?.title
                }
              />

              <InfoItem
                label="Company"
                value={
                  document.businessIdea
                    ?.companyName
                }
              />

              <InfoItem
                label="Category"
                value={
                  document.businessIdea
                    ?.category
                }

              />

              <InfoItem
                label="Location"
                value={
                  [
                    document.businessIdea
                      ?.city,
                    document.businessIdea
                      ?.state,
                  ]
                    .filter(Boolean)
                    .join(", ") ||
                  "Not provided"
                }
                icon={
                  <MapPin size={14} />
                }
                last
              />

              <Link
                to={`/admin/ideas/${document.businessIdea?._id}`}
                className="
                  mt-4
                  flex
                  w-full
                  items-center
                  justify-center
                  gap-2
                  rounded-2xl
                  bg-cf-cream
                  px-4
                  py-3
                  text-sm
                  font-black
                  hover:bg-black
                  hover:text-white
                "
              >
                View Business Idea
              </Link>
            </InfoSection>

            {/* ENTREPRENEUR */}

            <InfoSection
              icon={<User size={19} />}
              title="Entrepreneur"
            >
              <InfoItem
                label="Name"
                value={
                  document.entrepreneur
                    ?.name
                }
              />

              <InfoItem
                label="Email"
                value={
                  document.entrepreneur
                    ?.email
                }
              />

              <InfoItem
                label="Phone"
                value={
                  document.entrepreneur
                    ?.phone
                }
                last
              />
            </InfoSection>

            {/* DOCUMENT INFORMATION */}

            <InfoSection
              icon={<FileText size={19} />}
              title="Document Information"
            >
              <InfoItem
                label="Document Type"
                value={
                  document.documentType
                }
              />

              <InfoItem
                label="File Name"
                value={
                  document.originalName
                }
              />

              <InfoItem
                label="File Size"
                value={formatFileSize(
                  document.fileSize
                )}
              />

              <InfoItem
                label="Uploaded"
                value={formatDate(
                  document.createdAt
                )}
              />

              <InfoItem
                label="Reviewed"
                value={
                  document.reviewedAt
                    ? formatDate(
                        document.reviewedAt
                      )
                    : "Not reviewed"
                }
                icon={
                  <CalendarDays
                    size={14}
                  />
                }
                last
              />
            </InfoSection>

            {/* ACTIONS */}

            {isPending && (
              <div className="
                rounded-3xl
                border
                border-black/10
                bg-white
                p-6
              ">
                <div className="
                  flex
                  items-start
                  gap-3
                ">
                  <ShieldCheck
                    size={21}
                    className="
                      shrink-0
                      text-cf-orange
                    "
                  />

                  <div>
                    <h2 className="
                      font-black
                    ">
                      Review Decision
                    </h2>

                    <p className="
                      mt-1
                      text-xs
                      leading-5
                      text-black/45
                    ">
                      Review the document
                      carefully before making
                      a decision.
                    </p>
                  </div>
                </div>

                {!showRejectBox ? (
                  <div className="
                    mt-5
                    space-y-3
                  ">
                    <button
                      onClick={handleAccept}
                      disabled={
                        actionLoading
                      }
                      className="
                        flex
                        w-full
                        items-center
                        justify-center
                        gap-2
                        rounded-2xl
                        bg-green-600
                        px-4
                        py-3.5
                        text-sm
                        font-black
                        text-white
                        hover:bg-green-700
                        disabled:opacity-50
                      "
                    >
                      <CheckCircle2
                        size={18}
                      />

                      {actionLoading
                        ? "Processing..."
                        : "Accept Document"}
                    </button>

                    <button
                      onClick={() => {
                        setShowRejectBox(
                          true
                        );
                        setActionError("");
                      }}
                      disabled={
                        actionLoading
                      }
                      className="
                        flex
                        w-full
                        items-center
                        justify-center
                        gap-2
                        rounded-2xl
                        bg-red-600
                        px-4
                        py-3.5
                        text-sm
                        font-black
                        text-white
                        hover:bg-red-700
                        disabled:opacity-50
                      "
                    >
                      <XCircle size={18} />

                      Reject Document
                    </button>
                  </div>
                ) : (
                  <div className="mt-5">
                    <label className="
                      text-sm
                      font-black
                    ">
                      Rejection Reason
                    </label>

                    <textarea
                      value={
                        rejectComment
                      }
                      onChange={(event) =>
                        setRejectComment(
                          event.target.value
                        )
                      }
                      rows={5}
                      placeholder="
                        Explain why this document is being rejected...
                      "
                      className="
                        input
                        mt-2
                        min-h-[130px]
                        w-full
                        resize-y
                        p-4
                      "
                    />

                    <button
                      onClick={
                        handleReject
                      }
                      disabled={
                        actionLoading
                      }
                      className="
                        mt-3
                        flex
                        w-full
                        items-center
                        justify-center
                        gap-2
                        rounded-2xl
                        bg-red-600
                        px-4
                        py-3
                        text-sm
                        font-black
                        text-white
                        hover:bg-red-700
                        disabled:opacity-50
                      "
                    >
                      <XCircle
                        size={17}
                      />

                      {actionLoading
                        ? "Rejecting..."
                        : "Confirm Rejection"}
                    </button>

                    <button
                      onClick={() => {
                        setShowRejectBox(
                          false
                        );
                        setRejectComment(
                          ""
                        );
                        setActionError(
                          ""
                        );
                      }}
                      disabled={
                        actionLoading
                      }
                      className="
                        mt-2
                        w-full
                        rounded-2xl
                        border
                        border-black/10
                        bg-cf-cream
                        px-4
                        py-3
                        text-sm
                        font-black
                        hover:bg-black/5
                      "
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* ACCEPTED */}

            {isAccepted && (
              <div className="
                rounded-3xl
                border
                border-green-200
                bg-green-50
                p-6
              ">
                <div className="
                  flex
                  items-start
                  gap-3
                ">
                  <CheckCircle2
                    size={23}
                    className="
                      shrink-0
                      text-green-600
                    "
                  />

                  <div>
                    <p className="
                      font-black
                      text-green-800
                    ">
                      Document Accepted
                    </p>

                    <p className="
                      mt-1
                      text-sm
                      leading-6
                      text-green-700
                    ">
                      This document has been
                      approved by the admin.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* REJECTED */}

            {isRejected && (
              <div className="
                rounded-3xl
                border
                border-red-200
                bg-red-50
                p-6
              ">
                <div className="
                  flex
                  items-start
                  gap-3
                ">
                  <XCircle
                    size={23}
                    className="
                      shrink-0
                      text-red-600
                    "
                  />

                  <div>
                    <p className="
                      font-black
                      text-red-800
                    ">
                      Document Rejected
                    </p>

                    {document.adminComment && (
                      <p className="
                        mt-2
                        text-sm
                        leading-6
                        text-red-700
                      ">
                        Reason:{" "}
                        {
                          document.adminComment
                        }
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </aside>
        </div>

        {/* BACK */}

        <div className="
          mt-8
          text-center
        ">
          <Link
            to="/admin/documents"
            className="
              inline-flex
              items-center
              gap-2
              text-sm
              font-bold
              text-black/45
              hover:text-black
            "
          >
            <ArrowLeft size={15} />

            Back to all documents
          </Link>
        </div>
      </main>
    </div>
  );
}


/* ---------------------------------- */
/* INFO SECTION */
/* ---------------------------------- */

function InfoSection({
  icon,
  title,
  children,
}) {
  return (
    <section className="
      rounded-3xl
      border
      border-black/10
      bg-white
      p-5
    ">
      <div className="
        flex
        items-center
        gap-2
        border-b
        border-black/5
        pb-4
      ">
        {icon}

        <h2 className="
          font-black
        ">
          {title}
        </h2>
      </div>

      <div className="
        mt-2
      ">
        {children}
      </div>
    </section>
  );
}


/* ---------------------------------- */
/* INFO ITEM */
/* ---------------------------------- */

function InfoItem({
  label,
  value,
  icon,
  last = false,
}) {
  return (
    <div
      className={`
        py-3
        ${
          !last
            ? "border-b border-black/5"
            : ""
        }
      `}
    >
      <div className="
        flex
        items-center
        gap-1.5
      ">
        {icon}

        <p className="
          text-[10px]
          font-black
          uppercase
          tracking-wider
          text-black/35
        ">
          {label}
        </p>
      </div>

      <p className="
        mt-1
        break-words
        text-sm
        font-bold
      ">
        {value || "Not provided"}
      </p>
    </div>
  );
}