import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Building2,
  MapPin,
  IndianRupee,
  User,
  Mail,
  Phone,
  CheckCircle2,
  XCircle,
  FileText,
  ShieldCheck,
  Clock3,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import api from "../../services/api";

export default function AdminIdeaDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [idea, setIdea] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [showRejectBox, setShowRejectBox] = useState(false);
  const [rejectComment, setRejectComment] = useState("");

  async function loadIdea() {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(`/admin/ideas/${id}`);

      setIdea(response.data.idea || null);
      setDocuments(response.data.documents || []);
    } catch (err) {
      console.error("Failed to load idea:", err);
      setError(
        err.response?.data?.message ||
          "Failed to load business idea details."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadIdea();
  }, [id]);

  function formatMoney(amount) {
    if (amount === undefined || amount === null) return "₹0";
    return `₹${Number(amount).toLocaleString("en-IN")}`;
  }

  function formatDate(date) {
    if (!date) return "—";

    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  }

  function documentStatusClass(status) {
    if (status === "ACCEPTED") {
      return "border-green-200 bg-green-50 text-green-700";
    }

    if (status === "REJECTED") {
      return "border-red-200 bg-red-50 text-red-700";
    }

    return "border-orange-200 bg-orange-50 text-orange-700";
  }

  async function handleVerify() {
    if (
      !window.confirm(
        "Are you sure you want to verify this business idea?"
      )
    ) {
      return;
    }

    try {
      setActionLoading(true);
      setActionError("");

      await api.patch(`/admin/ideas/${id}/verify`);
      await loadIdea();
    } catch (err) {
      console.error("Failed to verify idea:", err);
      setActionError(
        err.response?.data?.message ||
          "Failed to verify this business idea."
      );
    } finally {
      setActionLoading(false);
    }
  }

  async function handleReject() {
    if (!rejectComment.trim()) {
      setActionError("Please provide a rejection reason.");
      return;
    }

    try {
      setActionLoading(true);
      setActionError("");

      await api.patch(`/admin/ideas/${id}/reject`, {
        comment: rejectComment.trim(),
      });

      setRejectComment("");
      setShowRejectBox(false);

      await loadIdea();
    } catch (err) {
      console.error("Failed to reject idea:", err);
      setActionError(
        err.response?.data?.message ||
          "Failed to reject this business idea."
      );
    } finally {
      setActionLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-cf-cream p-6">
        <div className="mx-auto max-w-7xl">
          <div className="h-8 w-56 animate-pulse rounded-lg bg-black/10" />
          <div className="mt-6 h-96 animate-pulse rounded-3xl bg-white" />
        </div>
      </div>
    );
  }

  if (error || !idea) {
    return (
      <div className="min-h-screen bg-cf-cream px-5 py-10">
        <div className="mx-auto max-w-3xl">
          <Link
            to="/admin/ideas"
            className="inline-flex items-center gap-2 text-sm font-bold text-black/50 hover:text-black"
          >
            <ArrowLeft size={17} />
            Back to Business Ideas
          </Link>

          <div className="mt-6 rounded-3xl border border-red-200 bg-red-50 p-6 text-red-700">
            <div className="flex items-center gap-3 font-bold">
              <AlertCircle size={20} />
              {error || "Business idea not found."}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const isVerified = idea.verificationStatus === "VERIFIED";
  const isRejected = idea.verificationStatus === "REJECTED";
  const isPending = idea.verificationStatus === "PENDING";

  return (
    <div className="min-h-screen bg-cf-cream text-black">
      <header className="sticky top-0 z-30 border-b border-black/10 bg-cf-cream/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4">
          <div>
            <Link
              to="/admin/ideas"
              className="inline-flex items-center gap-2 text-sm font-bold text-black/50 hover:text-black"
            >
              <ArrowLeft size={16} />
              Business Ideas
            </Link>

            <h1 className="mt-2 text-2xl font-black md:text-3xl">
              Review Business Idea
            </h1>
          </div>

          <button
            type="button"
            onClick={loadIdea}
            disabled={loading}
            className="flex items-center gap-2 rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm font-bold shadow-sm hover:border-black/20 disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-7">
        {/* HEADER / STATUS */}
        <section className="rounded-3xl border border-black/10 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.18em] text-cf-orange">
                {idea.category || "Business"}
              </p>

              <h2 className="mt-2 text-3xl font-black">
                {idea.title || "Untitled Business Idea"}
              </h2>

              <p className="mt-2 text-black/50">
                {idea.companyName || "Company name not provided"}
              </p>
            </div>

            <StatusBadge status={idea.verificationStatus} />
          </div>

          {idea.verificationComment && (
            <div className="mt-6 rounded-2xl bg-cf-cream p-4">
              <p className="text-xs font-black uppercase tracking-wider text-black/40">
                Admin Comment
              </p>
              <p className="mt-2 text-sm font-semibold text-black/70">
                {idea.verificationComment}
              </p>
            </div>
          )}
        </section>

        {actionError && (
          <div className="mt-5 flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">
            <AlertCircle size={19} />
            {actionError}
          </div>
        )}

        {/* BUSINESS INFORMATION */}
        <section className="mt-6">
          <SectionTitle icon={<Building2 size={20} />}>
            Business Information
          </SectionTitle>

          <div className="grid gap-5 lg:grid-cols-2">
            <div className="rounded-3xl border border-black/10 bg-white p-6">
              <p className="text-xs font-black uppercase tracking-wider text-black/35">
                Description
              </p>

              <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-black/70">
                {idea.description || "No description provided."}
              </p>
            </div>

            <div className="rounded-3xl border border-black/10 bg-white p-6">
              <InfoRow label="Business Stage" value={idea.businessStage} />
              <InfoRow label="Business Model" value={idea.businessModel} />
              <InfoRow label="Target Market" value={idea.targetMarket} />
              <InfoRow
                label="Sub Category"
                value={idea.subCategory}
                last
              />
            </div>
          </div>
        </section>

        {/* FUNDING */}
        <section className="mt-6">
          <SectionTitle icon={<IndianRupee size={20} />}>
            Funding Details
          </SectionTitle>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <MetricCard
              label="Funding Required"
              value={formatMoney(idea.fundingRequired)}
            />
            <MetricCard
              label="Amount Raised"
              value={formatMoney(idea.amountRaised)}
            />
            <MetricCard
              label="Minimum Investment"
              value={formatMoney(idea.minimumInvestment)}
            />
            <MetricCard
              label="Equity Offered"
              value={`${idea.equityOffered || 0}%`}
            />
          </div>
        </section>

        {/* LOCATION */}
        <section className="mt-6">
          <SectionTitle icon={<MapPin size={20} />}>
            Location
          </SectionTitle>

          <div className="rounded-3xl border border-black/10 bg-white p-6">
            <div className="grid gap-5 sm:grid-cols-3">
              <InfoBox label="City" value={idea.city} />
              <InfoBox label="State" value={idea.state} />
              <InfoBox label="Country" value={idea.country} />
            </div>
          </div>
        </section>

        {/* ENTREPRENEUR */}
        <section className="mt-6">
          <SectionTitle icon={<User size={20} />}>
            Entrepreneur
          </SectionTitle>

          <div className="rounded-3xl border border-black/10 bg-white p-6">
            <div className="grid gap-5 md:grid-cols-2">
              <InfoBox
                label="Name"
                value={idea.entrepreneur?.name}
              />

              <InfoBox
                label="Email"
                value={idea.entrepreneur?.email}
                icon={<Mail size={15} />}
              />

              <InfoBox
                label="Phone"
                value={idea.entrepreneur?.phone}
                icon={<Phone size={15} />}
              />

              <InfoBox
                label="Verification Status"
                value={idea.entrepreneur?.verificationStatus}
              />
            </div>
          </div>
        </section>

        {/* DOCUMENTS */}
        <section className="mt-6">
          <SectionTitle icon={<FileText size={20} />}>
            Verification Documents
          </SectionTitle>

          <div className="rounded-3xl border border-black/10 bg-white p-6">
            {documents.length === 0 ? (
              <div className="rounded-2xl bg-cf-cream p-6 text-center">
                <FileText
                  size={35}
                  className="mx-auto text-black/20"
                />
                <p className="mt-3 text-sm font-semibold text-black/50">
                  No verification documents have been uploaded.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {documents.map((document) => (
                  <div
                    key={document._id}
                    className="flex flex-col gap-4 rounded-2xl border border-black/10 p-4 md:flex-row md:items-center md:justify-between"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="rounded-xl bg-cf-cream p-3">
                        <FileText size={20} />
                      </div>

                      <div className="min-w-0">
                        <p className="text-sm font-black">
                          {document.documentType}
                        </p>

                        <p className="truncate text-xs text-black/45">
                          {document.originalName}
                        </p>

                        {document.createdAt && (
                          <p className="mt-1 text-[10px] text-black/35">
                            Uploaded: {formatDate(document.createdAt)}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span
                        className={`rounded-full border px-3 py-1.5 text-[11px] font-black ${documentStatusClass(
                          document.status
                        )}`}
                      >
                        {document.status}
                      </span>

                      <Link
                        to={`/admin/documents/${document._id}`}
                        className="rounded-xl bg-black px-4 py-2.5 text-xs font-black text-white hover:bg-cf-orange hover:text-black"
                      >
                        Review
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* ADMIN ACTIONS */}
        {isPending && (
          <section className="mt-6">
            <div className="rounded-3xl border border-black/10 bg-white p-6">
              <div className="flex items-start gap-3">
                <ShieldCheck
                  size={22}
                  className="text-cf-orange"
                />

                <div>
                  <h2 className="text-xl font-black">
                    Verification Decision
                  </h2>

                  <p className="mt-1 text-sm leading-6 text-black/50">
                    Verify this idea only after reviewing the submitted
                    verification documents.
                  </p>
                </div>
              </div>

              {!showRejectBox ? (
                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={handleVerify}
                    disabled={actionLoading}
                    className="flex items-center justify-center gap-2 rounded-2xl bg-green-600 px-5 py-3.5 text-sm font-black text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <CheckCircle2 size={18} />
                    {actionLoading ? "Processing..." : "Verify Idea"}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setShowRejectBox(true);
                      setActionError("");
                    }}
                    disabled={actionLoading}
                    className="flex items-center justify-center gap-2 rounded-2xl bg-red-600 px-5 py-3.5 text-sm font-black text-white transition hover:bg-red-700 disabled:opacity-50"
                  >
                    <XCircle size={18} />
                    Reject Idea
                  </button>
                </div>
              ) : (
                <div className="mt-6">
                  <label className="text-sm font-black">
                    Rejection Reason
                  </label>

                  <textarea
                    value={rejectComment}
                    onChange={(event) =>
                      setRejectComment(event.target.value)
                    }
                    placeholder="Explain why this business idea is being rejected..."
                    rows={5}
                    className="input mt-2 min-h-[130px] w-full resize-y p-4"
                  />

                  <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                    <button
                      type="button"
                      onClick={handleReject}
                      disabled={actionLoading}
                      className="flex items-center justify-center gap-2 rounded-2xl bg-red-600 px-5 py-3 text-sm font-black text-white hover:bg-red-700 disabled:opacity-50"
                    >
                      <XCircle size={17} />
                      {actionLoading
                        ? "Rejecting..."
                        : "Confirm Rejection"}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setShowRejectBox(false);
                        setRejectComment("");
                        setActionError("");
                      }}
                      disabled={actionLoading}
                      className="rounded-2xl border border-black/10 bg-cf-cream px-5 py-3 text-sm font-black hover:bg-black/5"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {isVerified && (
          <div className="mt-6 flex items-start gap-3 rounded-3xl border border-green-200 bg-green-50 p-6 text-green-800">
            <CheckCircle2 size={23} className="shrink-0" />

            <div>
              <p className="font-black">
                This business idea is verified.
              </p>

              <p className="mt-1 text-sm text-green-700">
                It can now appear in the investor marketplace according
                to the platform rules.
              </p>
            </div>
          </div>
        )}

        {isRejected && (
          <div className="mt-6 flex items-start gap-3 rounded-3xl border border-red-200 bg-red-50 p-6 text-red-800">
            <XCircle size={23} className="shrink-0" />

            <div>
              <p className="font-black">
                This business idea has been rejected.
              </p>

              {idea.verificationComment && (
                <p className="mt-1 text-sm text-red-700">
                  Reason: {idea.verificationComment}
                </p>
              )}
            </div>
          </div>
        )}

        <div className="mt-8 text-center">
          <button
            type="button"
            onClick={() => navigate("/admin/ideas")}
            className="inline-flex items-center gap-2 text-sm font-bold text-black/45 hover:text-black"
          >
            <ArrowLeft size={15} />
            Back to all business ideas
          </button>
        </div>
      </main>
    </div>
  );
}

function StatusBadge({ status }) {
  if (status === "VERIFIED") {
    return (
      <div className="flex items-center gap-2 self-start rounded-full border border-green-200 bg-green-50 px-4 py-2 text-sm font-black text-green-700">
        <CheckCircle2 size={17} />
        VERIFIED
      </div>
    );
  }

  if (status === "REJECTED") {
    return (
      <div className="flex items-center gap-2 self-start rounded-full border border-red-200 bg-red-50 px-4 py-2 text-sm font-black text-red-700">
        <XCircle size={17} />
        REJECTED
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 self-start rounded-full border border-orange-200 bg-orange-50 px-4 py-2 text-sm font-black text-orange-700">
      <Clock3 size={17} />
      PENDING REVIEW
    </div>
  );
}

function SectionTitle({ icon, children }) {
  return (
    <div className="mb-4 flex items-center gap-2">
      {icon}
      <h2 className="text-xl font-black">{children}</h2>
    </div>
  );
}

function InfoRow({ label, value, last = false }) {
  return (
    <div
      className={`py-3 ${
        !last ? "border-b border-black/5" : ""
      }`}
    >
      <p className="text-[10px] font-black uppercase tracking-wider text-black/35">
        {label}
      </p>

      <p className="mt-1 text-sm font-semibold text-black/70">
        {value || "Not provided"}
      </p>
    </div>
  );
}

function InfoBox({ label, value, icon }) {
  return (
    <div className="rounded-2xl bg-cf-cream p-4">
      <div className="flex items-center gap-2">
        {icon}

        <p className="text-[10px] font-black uppercase tracking-wider text-black/35">
          {label}
        </p>
      </div>

      <p className="mt-2 break-words text-sm font-bold">
        {value || "Not provided"}
      </p>
    </div>
  );
}

function MetricCard({ label, value }) {
  return (
    <div className="rounded-3xl border border-black/10 bg-white p-5">
      <p className="text-[10px] font-black uppercase tracking-wider text-black/35">
        {label}
      </p>

      <p className="mt-2 text-xl font-black">{value}</p>
    </div>
  );
}
