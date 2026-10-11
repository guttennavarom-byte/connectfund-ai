import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  LayoutDashboard,
  Lightbulb,
  FileCheck2,
  Users,
  TrendingUp,
  IndianRupee,
  Clock3,
  CheckCircle2,
  XCircle,
  ShieldCheck,
  ArrowRight,
  RefreshCw,
  LogOut,
} from "lucide-react";

import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

export default function AdminDashboard() {
  const { user, logout } = useAuth();

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadDashboard() {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        "/admin/dashboard"
      );

      setStats(response.data.stats);
    } catch (err) {
      console.error(
        "Admin dashboard error:",
        err
      );

      setError(
        err.response?.data?.message ||
          "Unable to load admin dashboard."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  function handleLogout() {
    logout();
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f8f5ef] flex items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-orange-500 border-t-transparent" />

          <p className="mt-4 font-bold text-black/60">
            Loading admin dashboard...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8f5ef]">

      {/* =====================================================
          SIDEBAR
      ===================================================== */}

      <aside className="fixed left-0 top-0 z-40 hidden h-screen w-64 border-r border-black/10 bg-black text-white lg:flex lg:flex-col">

        {/* LOGO */}

        <div className="border-b border-white/10 p-6">
          <Link
            to="/admin"
            className="block"
          >
            <div className="text-2xl font-black tracking-tight">
              CONNECT
              <span className="text-orange-500">
                FUND
              </span>
            </div>

            <p className="mt-1 text-xs font-bold uppercase tracking-[0.2em] text-white/40">
              Admin Console
            </p>
          </Link>
        </div>

        {/* NAVIGATION */}

        <nav className="flex-1 p-4">

          <AdminNavItem
            to="/admin"
            icon={<LayoutDashboard size={18} />}
            label="Dashboard"
            active
          />

          <AdminNavItem
            to="/admin/ideas"
            icon={<Lightbulb size={18} />}
            label="Business Ideas"
            badge={
              stats?.pendingIdeas > 0
                ? stats.pendingIdeas
                : null
            }
          />

          <AdminNavItem
            to="/admin/documents"
            icon={<FileCheck2 size={18} />}
            label="Documents"
            badge={
              stats?.pendingDocuments > 0
                ? stats.pendingDocuments
                : null
            }
          />

          <AdminNavItem
            to="/admin/users"
            icon={<Users size={18} />}
            label="Users"
          />

        </nav>

        {/* ADMIN PROFILE */}

        <div className="border-t border-white/10 p-4">

          <div className="mb-3 rounded-xl bg-white/5 p-3">
            <p className="text-sm font-bold">
              {user?.name ||
                "CONNECTFUND Admin"}
            </p>

            <p className="mt-1 truncate text-xs text-white/40">
              {user?.email}
            </p>

            <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-orange-500/10 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-orange-400">
              <ShieldCheck size={11} />
              Administrator
            </span>
          </div>

          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-bold text-white/50 transition hover:bg-white/10 hover:text-white"
          >
            <LogOut size={17} />
            Logout
          </button>

        </div>

      </aside>

      {/* =====================================================
          MAIN CONTENT
      ===================================================== */}

      <main className="lg:ml-64">

        {/* TOP BAR */}

        <header className="sticky top-0 z-30 border-b border-black/10 bg-[#f8f5ef]/90 px-5 py-4 backdrop-blur-xl md:px-8">

          <div className="flex items-center justify-between">

            <div>
              <p className="text-xs font-black uppercase tracking-[0.2em] text-orange-500">
                CONNECTFUND
              </p>

              <h1 className="mt-1 text-2xl font-black md:text-3xl">
                Admin Dashboard
              </h1>
            </div>

            <button
              onClick={loadDashboard}
              className="inline-flex items-center gap-2 rounded-xl border border-black/10 bg-white px-4 py-2 text-sm font-bold transition hover:border-orange-300 hover:text-orange-600"
            >
              <RefreshCw
                size={16}
                className={
                  loading
                    ? "animate-spin"
                    : ""
                }
              />

              <span className="hidden sm:inline">
                Refresh
              </span>
            </button>

          </div>

        </header>

        <div className="p-5 md:p-8">

          {/* ERROR */}

          {error && (
            <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">
              {error}
            </div>
          )}

          {/* =================================================
              STAT CARDS
          ================================================= */}

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

            <StatCard
              title="Total Users"
              value={
                stats?.totalUsers || 0
              }
              subtitle={`${stats?.totalEntrepreneurs || 0} entrepreneurs • ${
                stats?.totalInvestors || 0
              } investors`}
              icon={<Users size={21} />}
            />

            <StatCard
              title="Business Ideas"
              value={
                stats?.totalIdeas || 0
              }
              subtitle={`${stats?.verifiedIdeas || 0} verified`}
              icon={
                <Lightbulb size={21} />
              }
            />

            <StatCard
              title="Pending Reviews"
              value={
                (stats?.pendingIdeas || 0) +
                (stats?.pendingDocuments || 0)
              }
              subtitle={`${stats?.pendingIdeas || 0} ideas • ${stats?.pendingDocuments || 0} documents`}
              icon={
                <Clock3 size={21} />
              }
              highlight
            />

            <StatCard
              title="Confirmed Funding"
              value={`₹${formatNumber(
                stats?.totalFundingReceived || 0
              )}`}
              subtitle={`${stats?.confirmedInvestments || 0} confirmed deals`}
              icon={
                <IndianRupee size={21} />
              }
            />

          </div>

          {/* =================================================
              VERIFICATION OVERVIEW
          ================================================= */}

          <section className="mt-6 grid gap-5 xl:grid-cols-3">

            <div className="rounded-[2rem] border border-black/10 bg-white p-6 xl:col-span-2">

              <div className="flex items-start justify-between">

                <div>
                  <p className="text-xs font-black uppercase tracking-[0.15em] text-black/40">
                    Verification overview
                  </p>

                  <h2 className="mt-1 text-2xl font-black">
                    Business idea status
                  </h2>
                </div>

                <div className="rounded-xl bg-orange-50 p-3 text-orange-600">
                  <ShieldCheck size={22} />
                </div>

              </div>

              <div className="mt-7 grid gap-4 sm:grid-cols-3">

                <StatusCard
                  label="Pending"
                  value={
                    stats?.pendingIdeas || 0
                  }
                  icon={
                    <Clock3 size={18} />
                  }
                  className="bg-orange-50 text-orange-700"
                />

                <StatusCard
                  label="Verified"
                  value={
                    stats?.verifiedIdeas || 0
                  }
                  icon={
                    <CheckCircle2 size={18} />
                  }
                  className="bg-green-50 text-green-700"
                />

                <StatusCard
                  label="Rejected"
                  value={
                    stats?.rejectedIdeas || 0
                  }
                  icon={
                    <XCircle size={18} />
                  }
                  className="bg-red-50 text-red-700"
                />

              </div>

              <Link
                to="/admin/ideas"
                className="mt-6 inline-flex items-center gap-2 text-sm font-black text-orange-600 hover:text-orange-700"
              >
                Review business ideas
                <ArrowRight size={16} />
              </Link>

            </div>

            {/* DOCUMENT REVIEW */}

            <div className="rounded-[2rem] bg-black p-6 text-white">

              <div className="flex items-start justify-between">

                <div>
                  <p className="text-xs font-black uppercase tracking-[0.15em] text-orange-400">
                    Private documents
                  </p>

                  <h2 className="mt-1 text-2xl font-black">
                    Document queue
                  </h2>
                </div>

                <FileCheck2
                  className="text-orange-500"
                  size={25}
                />

              </div>

              <div className="mt-8">

                <p className="text-5xl font-black">
                  {stats?.pendingDocuments ||
                    0}
                </p>

                <p className="mt-2 text-sm text-white/50">
                  documents waiting for
                  administrator review
                </p>

              </div>

              <Link
                to="/admin/documents"
                className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 py-3 text-sm font-black text-black transition hover:bg-orange-400"
              >
                Review documents
                <ArrowRight size={16} />
              </Link>

            </div>

          </section>

          {/* =================================================
              QUICK ACTIONS
          ================================================= */}

          <section className="mt-6">

            <div className="mb-4">
              <p className="text-xs font-black uppercase tracking-[0.15em] text-black/40">
                Administration
              </p>

              <h2 className="mt-1 text-2xl font-black">
                Quick actions
              </h2>
            </div>

            <div className="grid gap-4 md:grid-cols-3">

              <QuickAction
                to="/admin/ideas"
                icon={
                  <Lightbulb size={22} />
                }
                title="Review Business Ideas"
                description="Approve or reject submitted startup ideas."
              />

              <QuickAction
                to="/admin/documents"
                icon={
                  <FileCheck2 size={22} />
                }
                title="Review Documents"
                description="Securely review private verification documents."
              />

              <QuickAction
                to="/admin/users"
                icon={
                  <Users size={22} />
                }
                title="Manage Users"
                description="View entrepreneurs, investors and administrators."
              />

            </div>

          </section>

          {/* =================================================
              PLATFORM SUMMARY
          ================================================= */}

          <section className="mt-6 rounded-[2rem] border border-black/10 bg-white p-6">

            <div className="flex items-center gap-3">

              <div className="rounded-xl bg-orange-50 p-3 text-orange-600">
                <TrendingUp size={22} />
              </div>

              <div>
                <h2 className="text-xl font-black">
                  Platform summary
                </h2>

                <p className="text-sm text-black/45">
                  Current CONNECTFUND platform
                  activity
                </p>
              </div>

            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

              <SummaryItem
                label="Total entrepreneurs"
                value={
                  stats?.totalEntrepreneurs ||
                  0
                }
              />

              <SummaryItem
                label="Total investors"
                value={
                  stats?.totalInvestors || 0
                }
              />

              <SummaryItem
                label="Total investments"
                value={
                  stats?.totalInvestments ||
                  0
                }
              />

              <SummaryItem
                label="Verified ideas"
                value={
                  stats?.verifiedIdeas || 0
                }
              />

            </div>

          </section>

          {/* FOOTER */}

          <div className="py-8 text-center text-xs font-semibold text-black/30">
            CONNECTFUND Admin Console •
            Secure administration area
          </div>

        </div>

      </main>

    </div>
  );
}

// =====================================================
// COMPONENTS
// =====================================================

function AdminNavItem({
  to,
  icon,
  label,
  badge,
  active = false,
}) {
  return (
    <Link
      to={to}
      className={`mb-1 flex items-center justify-between rounded-xl px-3 py-3 text-sm font-bold transition ${
        active
          ? "bg-orange-500 text-black"
          : "text-white/55 hover:bg-white/10 hover:text-white"
      }`}
    >
      <span className="flex items-center gap-3">
        {icon}
        {label}
      </span>

      {badge && (
        <span
          className={`rounded-full px-2 py-0.5 text-[10px] font-black ${
            active
              ? "bg-black text-white"
              : "bg-orange-500 text-black"
          }`}
        >
          {badge}
        </span>
      )}
    </Link>
  );
}

function StatCard({
  title,
  value,
  subtitle,
  icon,
  highlight = false,
}) {
  return (
    <div
      className={`rounded-[1.5rem] border p-5 ${
        highlight
          ? "border-orange-200 bg-orange-50"
          : "border-black/10 bg-white"
      }`}
    >
      <div className="flex items-start justify-between">

        <div>
          <p className="text-xs font-black uppercase tracking-[0.12em] text-black/40">
            {title}
          </p>

          <p className="mt-3 text-3xl font-black">
            {value}
          </p>
        </div>

        <div className="rounded-xl bg-black/5 p-3 text-orange-600">
          {icon}
        </div>

      </div>

      <p className="mt-3 text-xs font-semibold text-black/40">
        {subtitle}
      </p>
    </div>
  );
}

function StatusCard({
  label,
  value,
  icon,
  className,
}) {
  return (
    <div
      className={`rounded-2xl p-4 ${className}`}
    >
      <div className="flex items-center justify-between">

        <span className="flex items-center gap-2 text-sm font-bold">
          {icon}
          {label}
        </span>

        <span className="text-2xl font-black">
          {value}
        </span>

      </div>
    </div>
  );
}

function QuickAction({
  to,
  icon,
  title,
  description,
}) {
  return (
    <Link
      to={to}
      className="group rounded-[1.5rem] border border-black/10 bg-white p-5 transition hover:-translate-y-1 hover:border-orange-300 hover:shadow-lg"
    >
      <div className="flex items-start justify-between">

        <div className="rounded-xl bg-orange-50 p-3 text-orange-600 transition group-hover:bg-orange-500 group-hover:text-black">
          {icon}
        </div>

        <ArrowRight
          size={18}
          className="text-black/20 transition group-hover:translate-x-1 group-hover:text-orange-500"
        />

      </div>

      <h3 className="mt-5 font-black">
        {title}
      </h3>

      <p className="mt-2 text-sm leading-6 text-black/45">
        {description}
      </p>
    </Link>
  );
}

function SummaryItem({
  label,
  value,
}) {
  return (
    <div className="rounded-2xl bg-[#f8f5ef] p-4">
      <p className="text-xs font-bold text-black/40">
        {label}
      </p>

      <p className="mt-2 text-2xl font-black">
        {value}
      </p>
    </div>
  );
}

function formatNumber(number) {
  return new Intl.NumberFormat(
    "en-IN"
  ).format(number || 0);
}