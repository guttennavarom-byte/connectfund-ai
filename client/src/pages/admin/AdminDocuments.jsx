import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Search,
  RefreshCw,
  FileText,
  Eye,
  CheckCircle2,
  XCircle,
  Clock3,
  AlertCircle,
  Building2,
  User,
} from "lucide-react";

import api from "../../services/api";

export default function AdminDocuments() {
  const [documents, setDocuments] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [search, setSearch] = useState("");

  const [status, setStatus] = useState("ALL");

  async function loadDocuments() {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/documents");

      setDocuments(response.data.documents || []);
    } catch (err) {
      console.error(
        "Failed to load documents:",
        err
      );

      setError(
        err.response?.data?.message ||
          "Failed to load verification documents."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDocuments();
  }, []);

  function getStatusStyle(value) {
    switch (value) {
      case "ACCEPTED":
        return `
          border-green-200
          bg-green-50
          text-green-700
        `;

      case "REJECTED":
        return `
          border-red-200
          bg-red-50
          text-red-700
        `;

      default:
        return `
          border-orange-200
          bg-orange-50
          text-orange-700
        `;
    }
  }

  function getStatusIcon(value) {
    switch (value) {
      case "ACCEPTED":
        return <CheckCircle2 size={14} />;

      case "REJECTED":
        return <XCircle size={14} />;

      default:
        return <Clock3 size={14} />;
    }
  }

  function formatFileSize(bytes) {
    if (!bytes) return "Unknown size";

    if (bytes < 1024) {
      return `${bytes} B`;
    }

    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  function formatDate(date) {
    if (!date) return "—";

    return new Date(date).toLocaleDateString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }
    );
  }

  const filteredDocuments = documents.filter(
    (document) => {
      const matchesStatus =
        status === "ALL" ||
        document.status === status;

      const searchText =
        search.toLowerCase().trim();

      if (!searchText) {
        return matchesStatus;
      }

      const searchableText = [
        document.originalName,
        document.documentType,
        document.status,
        document.businessIdea?.title,
        document.businessIdea?.companyName,
        document.entrepreneur?.name,
        document.entrepreneur?.email,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return (
        matchesStatus &&
        searchableText.includes(searchText)
      );
    }
  );

  const pendingCount = documents.filter(
    (document) =>
      document.status === "PENDING"
  ).length;

  const acceptedCount = documents.filter(
    (document) =>
      document.status === "ACCEPTED"
  ).length;

  const rejectedCount = documents.filter(
    (document) =>
      document.status === "REJECTED"
  ).length;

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
              to="/admin"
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

              Admin Dashboard
            </Link>

            <h1 className="
              mt-2
              text-2xl
              font-black
              md:text-3xl
            ">
              Verification Documents
            </h1>

            <p className="
              mt-1
              text-sm
              text-black/50
            ">
              Review documents submitted by
              entrepreneurs.
            </p>
          </div>

          <button
            onClick={loadDocuments}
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
        {/* SUMMARY */}

        <div className="
          grid
          gap-4
          sm:grid-cols-3
        ">
          <DocumentStat
            icon={<Clock3 size={20} />}
            label="Pending"
            value={pendingCount}
            description="Waiting for review"
          />

          <DocumentStat
            icon={
              <CheckCircle2 size={20} />
            }
            label="Accepted"
            value={acceptedCount}
            description="Approved documents"
          />

          <DocumentStat
            icon={<XCircle size={20} />}
            label="Rejected"
            value={rejectedCount}
            description="Rejected documents"
          />
        </div>

        {/* FILTERS */}

        <div className="
          mt-6
          rounded-3xl
          border
          border-black/10
          bg-white
          p-4
          shadow-sm
        ">
          <div className="
            flex
            flex-col
            gap-4
            lg:flex-row
            lg:items-center
            lg:justify-between
          ">
            {/* SEARCH */}

            <div className="
              relative
              w-full
              lg:max-w-md
            ">
              <Search
                size={18}
                className="
                  absolute
                  left-4
                  top-1/2
                  -translate-y-1/2
                  text-black/35
                "
              />

              <input
                value={search}
                onChange={(event) =>
                  setSearch(
                    event.target.value
                  )
                }
                placeholder="
                  Search document, idea or entrepreneur...
                "
                className="
                  input
                  w-full
                  pl-11
                "
              />
            </div>

            {/* STATUS */}

            <div className="
              flex
              flex-wrap
              gap-2
            ">
              {[
                "ALL",
                "PENDING",
                "ACCEPTED",
                "REJECTED",
              ].map((item) => (
                <button
                  key={item}
                  onClick={() =>
                    setStatus(item)
                  }
                  className={`
                    rounded-xl
                    px-4
                    py-2.5
                    text-xs
                    font-black
                    transition

                    ${
                      status === item
                        ? "bg-black text-white"
                        : "bg-cf-cream text-black/50 hover:text-black"
                    }
                  `}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* ERROR */}

        {error && (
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

            {error}
          </div>
        )}

        {/* LOADING */}

        {loading && (
          <div className="
            mt-6
            space-y-3
          ">
            {[1, 2, 3, 4].map(
              (item) => (
                <div
                  key={item}
                  className="
                    h-28
                    animate-pulse
                    rounded-3xl
                    bg-white
                  "
                />
              )
            )}
          </div>
        )}

        {/* EMPTY */}

        {!loading &&
          !error &&
          filteredDocuments.length === 0 && (
            <div className="
              mt-6
              rounded-3xl
              border
              border-black/10
              bg-white
              px-6
              py-16
              text-center
            ">
              <FileText
                size={44}
                className="
                  mx-auto
                  text-black/20
                "
              />

              <h2 className="
                mt-4
                text-xl
                font-black
              ">
                No documents found
              </h2>

              <p className="
                mt-2
                text-sm
                text-black/50
              ">
                There are no documents matching
                the current filters.
              </p>
            </div>
          )}

        {/* DOCUMENT LIST */}

        {!loading &&
          !error &&
          filteredDocuments.length > 0 && (
            <div className="
              mt-6
              space-y-3
            ">
              {filteredDocuments.map(
                (document) => (
                  <DocumentCard
                    key={document._id}
                    document={document}
                    getStatusStyle={
                      getStatusStyle
                    }
                    getStatusIcon={
                      getStatusIcon
                    }
                    formatFileSize={
                      formatFileSize
                    }
                    formatDate={formatDate}
                  />
                )
              )}
            </div>
          )}
      </main>
    </div>
  );
}


/* ---------------------------------- */
/* DOCUMENT CARD */
/* ---------------------------------- */

function DocumentCard({
  document,
  getStatusStyle,
  getStatusIcon,
  formatFileSize,
  formatDate,
}) {
  return (
    <div className="
      rounded-3xl
      border
      border-black/10
      bg-white
      p-5
      shadow-sm
      transition
      hover:shadow-md
    ">
      <div className="
        flex
        flex-col
        gap-5
        lg:flex-row
        lg:items-center
        lg:justify-between
      ">
        {/* LEFT */}

        <div className="
          flex
          min-w-0
          items-start
          gap-4
        ">
          <div className="
            shrink-0
            rounded-2xl
            bg-cf-cream
            p-4
          ">
            <FileText size={23} />
          </div>

          <div className="
            min-w-0
          ">
            <div className="
              flex
              flex-wrap
              items-center
              gap-2
            ">
              <h2 className="
                text-base
                font-black
              ">
                {document.documentType}
              </h2>

              <span
                className={`
                  flex
                  items-center
                  gap-1.5
                  rounded-full
                  border
                  px-3
                  py-1
                  text-[10px]
                  font-black
                  ${getStatusStyle(
                    document.status
                  )}
                `}
              >
                {getStatusIcon(
                  document.status
                )}

                {document.status}
              </span>
            </div>

            <p className="
              mt-1
              truncate
              text-sm
              font-semibold
              text-black/60
            ">
              {document.originalName ||
                "Unnamed document"}
            </p>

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
                Size:{" "}
                {formatFileSize(
                  document.fileSize
                )}
              </span>

              <span>
                Uploaded:{" "}
                {formatDate(
                  document.createdAt
                )}
              </span>
            </div>
          </div>
        </div>

        {/* RIGHT */}

        <div className="
          flex
          flex-col
          gap-3
          lg:min-w-[310px]
        ">
          {/* IDEA */}

          <div className="
            rounded-2xl
            bg-cf-cream
            p-3
          ">
            <div className="
              flex
              items-center
              gap-2
            ">
              <Building2
                size={15}
                className="text-black/50"
              />

              <p className="
                truncate
                text-xs
                font-black
              ">
                {document.businessIdea?.title ||
                  "Business idea unavailable"}
              </p>
            </div>

            {document.businessIdea
              ?.companyName && (
              <p className="
                mt-1
                truncate
                pl-6
                text-[11px]
                text-black/45
              ">
                {
                  document.businessIdea
                    .companyName
                }
              </p>
            )}
          </div>

          {/* ENTREPRENEUR */}

          <div className="
            flex
            items-center
            gap-2
            text-xs
            text-black/50
          ">
            <User size={15} />

            <span className="truncate">
              {document.entrepreneur?.name ||
                "Unknown entrepreneur"}
            </span>

            {document.entrepreneur?.email && (
              <>
                <span>•</span>

                <span className="truncate">
                  {
                    document.entrepreneur
                      .email
                  }
                </span>
              </>
            )}
          </div>

          {/* ACTION */}

          <Link
            to={`/admin/documents/${document._id}`}
            className="
              flex
              items-center
              justify-center
              gap-2
              rounded-2xl
              bg-black
              px-4
              py-3
              text-sm
              font-black
              text-white
              transition
              hover:bg-cf-orange
              hover:text-black
            "
          >
            <Eye size={17} />

            Review Document
          </Link>
        </div>
      </div>
    </div>
  );
}


/* ---------------------------------- */
/* STAT CARD */
/* ---------------------------------- */

function DocumentStat({
  icon,
  label,
  value,
  description,
}) {
  return (
    <div className="
      rounded-3xl
      border
      border-black/10
      bg-white
      p-5
    ">
      <div className="
        flex
        items-center
        justify-between
      ">
        <div className="
          rounded-xl
          bg-cf-cream
          p-3
        ">
          {icon}
        </div>

        <p className="
          text-3xl
          font-black
        ">
          {value}
        </p>
      </div>

      <p className="
        mt-4
        text-sm
        font-black
      ">
        {label}
      </p>

      <p className="
        mt-1
        text-xs
        text-black/45
      ">
        {description}
      </p>
    </div>
  );
}