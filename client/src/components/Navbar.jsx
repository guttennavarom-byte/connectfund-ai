import {
  Link,
  useNavigate,
} from "react-router-dom";

import {
  LogOut,
  Sparkles,
  Menu,
  X,
} from "lucide-react";

import { useState } from "react";

import { useAuth } from "../context/AuthContext";

import NotificationBell from "./NotificationBell";

export default function Navbar() {
  const { user, logout } = useAuth();

  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] =
    useState(false);

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <header
      className="
        sticky
        top-0
        z-50
        border-b
        border-black/10
        bg-cf-cream/90
        backdrop-blur-xl
      "
    >
      <nav
        className="
          mx-auto
          flex
          max-w-7xl
          items-center
          justify-between
          px-5
          py-4
        "
      >
        {/* =====================================================
            LOGO
        ===================================================== */}

        <Link
          to="/"
          className="
            flex
            items-center
            gap-3
          "
        >
          <span
            className="
              grid
              h-10
              w-10
              place-items-center
              rounded-xl
              bg-black
              text-cf-orange
            "
          >
            <Sparkles size={19} />
          </span>

          <span
            className="
              text-xl
              font-black
              tracking-tight
            "
          >
            CONNECTFUND
          </span>
        </Link>

        {/* =====================================================
            DESKTOP NAVIGATION
        ===================================================== */}

        <div
          className="
            hidden
            items-center
            gap-2
            md:flex
          "
        >
          {/* HOME */}

          <Link
            to="/"
            className="
              rounded-full
              px-4
              py-2
              text-sm
              font-semibold
              transition
              hover:bg-black/5
            "
          >
            Home
          </Link>

          {/* ABOUT */}

          <Link
            to="/about"
            className="
              rounded-full
              px-4
              py-2
              text-sm
              font-semibold
              transition
              hover:bg-black/5
            "
          >
            About
          </Link>

          {user ? (
            <>
              {/* DASHBOARD */}

              <Link
                to="/dashboard"
                className="
                  rounded-full
                  bg-black
                  px-5
                  py-2.5
                  text-sm
                  font-bold
                  text-white
                  transition
                  hover:bg-cf-orange
                  hover:text-black
                "
              >
                Dashboard
              </Link>

              {/* =================================================
                  NOTIFICATION BELL
              ================================================= */}

              <NotificationBell />

              {/* LOGOUT */}

              <button
                type="button"
                onClick={handleLogout}
                className="
                  grid
                  h-10
                  w-10
                  place-items-center
                  rounded-full
                  border
                  border-black/10
                  bg-white/50
                  transition
                  hover:bg-white
                  hover:shadow-sm
                "
                title="Logout"
              >
                <LogOut size={17} />
              </button>
            </>
          ) : (
            /* LOGIN */

            <Link
              to="/login"
              className="
                rounded-full
                bg-cf-orange
                px-5
                py-2.5
                text-sm
                font-black
                transition
                hover:-translate-y-0.5
              "
            >
              Login
            </Link>
          )}
        </div>

        {/* =====================================================
            MOBILE TOP CONTROLS
        ===================================================== */}

        <div
          className="
            flex
            items-center
            gap-2
            md:hidden
          "
        >
          {user && <NotificationBell />}

          {/* MOBILE MENU BUTTON */}

          <button
            type="button"
            onClick={() =>
              setMobileOpen(
                (previous) => !previous
              )
            }
            className="
              grid
              h-10
              w-10
              place-items-center
              rounded-xl
              border
              border-black/10
              bg-white/50
              transition
              hover:bg-white
            "
            aria-label="Toggle menu"
          >
            {mobileOpen ? (
              <X size={20} />
            ) : (
              <Menu size={20} />
            )}
          </button>
        </div>
      </nav>

      {/* =======================================================
          MOBILE MENU
      ======================================================= */}

      {mobileOpen && (
        <div
          className="
            border-t
            border-black/10
            bg-cf-cream
            p-5
            md:hidden
          "
        >
          <div
            className="
              flex
              flex-col
              gap-2
            "
          >
            {/* HOME */}

            <Link
              onClick={() =>
                setMobileOpen(false)
              }
              to="/"
              className="
                rounded-xl
                p-3
                font-semibold
                transition
                hover:bg-white
              "
            >
              Home
            </Link>

            {/* ABOUT */}

            <Link
              onClick={() =>
                setMobileOpen(false)
              }
              to="/about"
              className="
                rounded-xl
                p-3
                font-semibold
                transition
                hover:bg-white
              "
            >
              About
            </Link>

            {user ? (
              <>
                {/* DASHBOARD */}

                <Link
                  onClick={() =>
                    setMobileOpen(false)
                  }
                  to="/dashboard"
                  className="
                    rounded-xl
                    bg-black
                    p-3
                    font-bold
                    text-white
                  "
                >
                  Dashboard
                </Link>

                {/* NOTIFICATIONS */}

                <Link
                  onClick={() =>
                    setMobileOpen(false)
                  }
                  to="/notifications"
                  className="
                    flex
                    items-center
                    gap-3
                    rounded-xl
                    p-3
                    font-bold
                    transition
                    hover:bg-white
                  "
                >
                  <NotificationBell />

                  <span>
                    Notifications
                  </span>
                </Link>

                {/* LOGOUT */}

                <button
                  type="button"
                  onClick={handleLogout}
                  className="
                    flex
                    items-center
                    gap-2
                    rounded-xl
                    p-3
                    text-left
                    font-bold
                    transition
                    hover:bg-white
                  "
                >
                  <LogOut size={17} />

                  Logout
                </button>
              </>
            ) : (
              /* LOGIN */

              <Link
                onClick={() =>
                  setMobileOpen(false)
                }
                to="/login"
                className="
                  rounded-xl
                  bg-cf-orange
                  p-3
                  font-black
                "
              >
                Login
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}