import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Search,
  RefreshCw,
  Users,
  UserRound,
  BriefcaseBusiness,
  ShieldCheck,
  Mail,
  Phone,
  MapPin,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Eye,
} from "lucide-react";

import api from "../../services/api";

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [role, setRole] = useState("ALL");

  async function loadUsers() {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/users");

      setUsers(response.data.users || []);
    } catch (err) {
      console.error("Failed to load users:", err);

      setError(
        err.response?.data?.message || "Failed to load users."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadUsers();
  }, []);

  function getRoleStyle(userRole) {
    switch (userRole) {
      case "admin":
        return "border-purple-200 bg-purple-50 text-purple-700";

      case "entrepreneur":
        return "border-orange-200 bg-orange-50 text-orange-700";

      case "investor":
        return "border-blue-200 bg-blue-50 text-blue-700";

      default:
        return "border-black/10 bg-black/5 text-black/60";
    }
  }

  function getRoleIcon(userRole) {
    if (userRole === "admin") {
      return <ShieldCheck size={14} />;
    }

    if (userRole === "entrepreneur") {
      return <UserRound size={14} />;
    }

    return <BriefcaseBusiness size={14} />;
  }

  function getVerificationStyle(status) {
    switch (status) {
      case "VERIFIED":
        return "border-green-200 bg-green-50 text-green-700";

      case "REJECTED":
        return "border-red-200 bg-red-50 text-red-700";

      case "PENDING":
        return "border-orange-200 bg-orange-50 text-orange-700";

      default:
        return "border-black/10 bg-black/5 text-black/50";
    }
  }

  function getVerificationIcon(status) {
    if (status === "VERIFIED") {
      return <CheckCircle2 size={13} />;
    }

    if (status === "REJECTED") {
      return <XCircle size={13} />;
    }

    return null;
  }

  function getLocation(user) {
    return [
      user.location?.city,
      user.location?.state,
    ]
      .filter(Boolean)
      .join(", ");
  }

  const filteredUsers = users.filter((user) => {
    const matchesRole =
      role === "ALL" || user.role === role;

    const searchText = search.toLowerCase().trim();

    if (!searchText) {
      return matchesRole;
    }

    const searchableText = [
      user.name,
      user.email,
      user.phone,
      user.role,
      user.location?.city,
      user.location?.state,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return (
      matchesRole &&
      searchableText.includes(searchText)
    );
  });

  const entrepreneurCount = users.filter(
    (user) => user.role === "entrepreneur"
  ).length;

  const investorCount = users.filter(
    (user) => user.role === "investor"
  ).length;

  const adminCount = users.filter(
    (user) => user.role === "admin"
  ).length;

  return (
    <div className="min-h-screen bg-cf-cream text-black">
      {/* HEADER */}

      <header className="sticky top-0 z-30 border-b border-black/10 bg-cf-cream/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4">
          <div>
            <Link
              to="/admin"
              className="inline-flex items-center gap-2 text-sm font-bold text-black/50 hover:text-black"
            >
              <ArrowLeft size={16} />
              Admin Dashboard
            </Link>

            <h1 className="mt-2 text-2xl font-black md:text-3xl">
              Manage Users
            </h1>

            <p className="mt-1 text-sm text-black/50">
              View and manage CONNECTFUND platform users.
            </p>
          </div>

          <button
            onClick={loadUsers}
            disabled={loading}
            type="button"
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
        {/* SUMMARY */}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <UserStat
            icon={<Users size={20} />}
            label="Total Users"
            value={users.length}
          />

          <UserStat
            icon={<UserRound size={20} />}
            label="Entrepreneurs"
            value={entrepreneurCount}
          />

          <UserStat
            icon={<BriefcaseBusiness size={20} />}
            label="Investors"
            value={investorCount}
          />

          <UserStat
            icon={<ShieldCheck size={20} />}
            label="Admins"
            value={adminCount}
          />
        </div>

        {/* FILTER BAR */}

        <div className="mt-6 rounded-3xl border border-black/10 bg-white p-4 shadow-sm">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            {/* SEARCH */}

            <div className="relative w-full lg:max-w-md">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-black/35"
              />

              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search name, email, phone or location..."
                className="input w-full pl-11"
              />
            </div>

            {/* ROLE FILTER */}

            <div className="flex flex-wrap gap-2">
              {[
                "ALL",
                "entrepreneur",
                "investor",
                "admin",
              ].map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setRole(item)}
                  className={`rounded-xl px-4 py-2.5 text-xs font-black capitalize transition ${
                    role === item
                      ? "bg-black text-white"
                      : "bg-cf-cream text-black/50 hover:text-black"
                  }`}
                >
                  {item === "ALL" ? "All" : item}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* ERROR */}

        {error && (
          <div className="mt-5 flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">
            <AlertCircle size={19} />
            {error}
          </div>
        )}

        {/* LOADING */}

        {loading && (
          <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div
                key={item}
                className="h-64 animate-pulse rounded-3xl bg-white"
              />
            ))}
          </div>
        )}

        {/* EMPTY */}

        {!loading &&
          !error &&
          filteredUsers.length === 0 && (
            <div className="mt-6 rounded-3xl border border-black/10 bg-white px-6 py-16 text-center">
              <Users
                size={45}
                className="mx-auto text-black/20"
              />

              <h2 className="mt-4 text-xl font-black">
                No users found
              </h2>

              <p className="mt-2 text-sm text-black/50">
                Try changing your search or role filter.
              </p>
            </div>
          )}

        {/* USERS */}

        {!loading &&
          !error &&
          filteredUsers.length > 0 && (
            <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filteredUsers.map((user) => (
                <UserCard
                  key={user._id}
                  user={user}
                  getRoleStyle={getRoleStyle}
                  getRoleIcon={getRoleIcon}
                  getVerificationStyle={getVerificationStyle}
                  getVerificationIcon={getVerificationIcon}
                  getLocation={getLocation}
                />
              ))}
            </div>
          )}
      </main>
    </div>
  );
}

/* ---------------------------------- */
/* USER CARD */
/* ---------------------------------- */

function UserCard({
  user,
  getRoleStyle,
  getRoleIcon,
  getVerificationStyle,
  getVerificationIcon,
  getLocation,
}) {
  const verificationStatus =
    user.verificationStatus || "NOT_SUBMITTED";

  return (
    <div className="rounded-3xl border border-black/10 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      {/* TOP */}

      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-black text-white">
            <UserRound size={22} />
          </div>

          <div className="min-w-0">
            <h2 className="truncate text-base font-black">
              {user.name || "Unnamed User"}
            </h2>

            <p className="truncate text-xs text-black/45">
              {user.email}
            </p>
          </div>
        </div>

        <span
          className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[10px] font-black ${getRoleStyle(
            user.role
          )}`}
        >
          {getRoleIcon(user.role)}
          {user.role}
        </span>
      </div>

      {/* DETAILS */}

      <div className="mt-5 space-y-3 border-t border-black/5 pt-4">
        <div className="flex items-center gap-2 text-xs text-black/50">
          <Mail size={15} />

          <span className="truncate">
            {user.email || "No email"}
          </span>
        </div>

        <div className="flex items-center gap-2 text-xs text-black/50">
          <Phone size={15} />

          <span>
            {user.phone || "No phone"}
          </span>
        </div>

        <div className="flex items-center gap-2 text-xs text-black/50">
          <MapPin size={15} />

          <span className="truncate">
            {getLocation(user) || "Location not provided"}
          </span>
        </div>
      </div>

      {/* STATUS */}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
        <span
          className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[10px] font-black ${getVerificationStyle(
            verificationStatus
          )}`}
        >
          {getVerificationIcon(verificationStatus)}
          {verificationStatus}
        </span>

        <span
          className={`rounded-full px-3 py-1.5 text-[10px] font-black ${
            user.isActive
              ? "bg-green-50 text-green-700"
              : "bg-red-50 text-red-700"
          }`}
        >
          {user.isActive ? "ACTIVE" : "INACTIVE"}
        </span>
      </div>

      {/* ACTION */}

      <Link
        to={`/admin/users/${user._id}`}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-black px-4 py-3 text-sm font-black text-white transition hover:bg-cf-orange hover:text-black"
      >
        <Eye size={17} />
        View User
      </Link>
    </div>
  );
}

/* ---------------------------------- */
/* STAT CARD */
/* ---------------------------------- */

function UserStat({
  icon,
  label,
  value,
}) {
  return (
    <div className="rounded-3xl border border-black/10 bg-white p-5">
      <div className="flex items-center justify-between">
        <div className="rounded-xl bg-cf-cream p-3">
          {icon}
        </div>

        <p className="text-3xl font-black">
          {value}
        </p>
      </div>

      <p className="mt-4 text-sm font-black">
        {label}
      </p>
    </div>
  );
}