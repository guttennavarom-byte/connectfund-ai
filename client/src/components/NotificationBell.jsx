import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Bell,
  CheckCheck,
  Trash2,
  X,
  ExternalLink,
  Info,
  CheckCircle2,
  XCircle,
  FileCheck2,
  FileX2,
  IndianRupee,
  MessageCircle,
  CalendarDays,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import {
  useNotifications,
} from "../context/NotificationContext";


// =====================================================
// NOTIFICATION ICON
// =====================================================

function NotificationIcon({ type }) {
  const common =
    "h-5 w-5";

  switch (type) {
    case "IDEA_VERIFIED":
      return (
        <CheckCircle2
          className={`${common} text-emerald-600`}
        />
      );

    case "IDEA_REJECTED":
      return (
        <XCircle
          className={`${common} text-red-500`}
        />
      );

    case "DOCUMENT_ACCEPTED":
      return (
        <FileCheck2
          className={`${common} text-emerald-600`}
        />
      );

    case "DOCUMENT_REJECTED":
      return (
        <FileX2
          className={`${common} text-red-500`}
        />
      );

    case "NEW_INVESTMENT":
    case "INVESTMENT_CONFIRMED":
      return (
        <IndianRupee
          className={`${common} text-orange-600`}
        />
      );

    case "NEW_MESSAGE":
      return (
        <MessageCircle
          className={`${common} text-blue-600`}
        />
      );

    case "MEETING_REQUEST":
    case "MEETING_CONFIRMED":
      return (
        <CalendarDays
          className={`${common} text-purple-600`}
        />
      );

    default:
      return (
        <Info
          className={`${common} text-gray-600`}
        />
      );
  }
}


// =====================================================
// TIME FORMAT
// =====================================================

function formatNotificationTime(date) {
  if (!date) {
    return "";
  }

  const notificationDate =
    new Date(date);

  const now = new Date();

  const difference =
    Math.floor(
      (now - notificationDate) / 1000
    );

  if (difference < 60) {
    return "Just now";
  }

  const minutes =
    Math.floor(
      difference / 60
    );

  if (minutes < 60) {
    return `${minutes} ${
      minutes === 1
        ? "minute"
        : "minutes"
    } ago`;
  }

  const hours =
    Math.floor(
      minutes / 60
    );

  if (hours < 24) {
    return `${hours} ${
      hours === 1
        ? "hour"
        : "hours"
    } ago`;
  }

  const days =
    Math.floor(
      hours / 24
    );

  if (days < 7) {
    return `${days} ${
      days === 1
        ? "day"
        : "days"
    } ago`;
  }

  return notificationDate.toLocaleDateString(
    "en-IN",
    {
      day: "numeric",
      month: "short",
      year: "numeric",
    }
  );
}


// =====================================================
// MAIN COMPONENT
// =====================================================

export default function NotificationBell() {
  const navigate = useNavigate();

  const {
    notifications,
    unreadCount,
    loading,
    markAsRead,
    markAllAsRead,
    deleteNotification,
  } = useNotifications();

  const [open, setOpen] =
    useState(false);

  const containerRef =
    useRef(null);


  // ===================================================
  // CLOSE WHEN CLICKING OUTSIDE
  // ===================================================

  useEffect(() => {
    function handleClickOutside(event) {
      if (
        containerRef.current &&
        !containerRef.current.contains(
          event.target
        )
      ) {
        setOpen(false);
      }
    }

    document.addEventListener(
      "mousedown",
      handleClickOutside
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );
    };
  }, []);


  // ===================================================
  // OPEN NOTIFICATION
  // ===================================================

  async function handleNotificationClick(
    notification
  ) {
    if (!notification.isRead) {
      await markAsRead(
        notification._id
      );
    }

    setOpen(false);

    if (notification.actionUrl) {
      navigate(
        notification.actionUrl
      );
    }
  }


  return (
    <div
      ref={containerRef}
      className="relative"
    >

      {/* =============================================
          BELL BUTTON
      ============================================= */}

      <button
        type="button"
        onClick={() =>
          setOpen((previous) =>
            !previous
          )
        }
        className="
          relative
          flex
          h-11
          w-11
          items-center
          justify-center
          rounded-full
          border
          border-black/10
          bg-white
          text-black
          shadow-sm
          transition
          hover:-translate-y-0.5
          hover:shadow-md
        "
        aria-label="Notifications"
      >
        <Bell
          className="h-5 w-5"
        />

        {/* UNREAD BADGE */}

        {unreadCount > 0 && (
          <span
            className="
              absolute
              -right-1
              -top-1
              flex
              min-h-[20px]
              min-w-[20px]
              items-center
              justify-center
              rounded-full
              bg-red-500
              px-1
              text-[10px]
              font-black
              text-white
              ring-2
              ring-white
            "
          >
            {unreadCount > 99
              ? "99+"
              : unreadCount}
          </span>
        )}
      </button>


      {/* =============================================
          DROPDOWN
      ============================================= */}

      {open && (
        <div
          className="
            absolute
            right-0
            z-50
            mt-3
            w-[380px]
            max-w-[calc(100vw-24px)]
            overflow-hidden
            rounded-3xl
            border
            border-black/10
            bg-white
            shadow-2xl
          "
        >

          {/* =========================================
              HEADER
          ========================================= */}

          <div
            className="
              flex
              items-center
              justify-between
              border-b
              border-black/10
              bg-black
              px-5
              py-4
              text-white
            "
          >
            <div>
              <h3 className="text-sm font-black">
                Notifications
              </h3>

              <p className="mt-0.5 text-[11px] text-white/60">
                {unreadCount > 0
                  ? `${unreadCount} unread notification${
                      unreadCount === 1
                        ? ""
                        : "s"
                    }`
                  : "You're all caught up"}
              </p>
            </div>

            <div className="flex items-center gap-1">

              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllAsRead}
                  className="
                    rounded-lg
                    px-2.5
                    py-2
                    text-[10px]
                    font-black
                    text-white/70
                    transition
                    hover:bg-white/10
                    hover:text-white
                  "
                  title="Mark all as read"
                >
                  <CheckCheck className="mr-1 inline h-3.5 w-3.5" />

                  Mark all
                </button>
              )}

              <button
                type="button"
                onClick={() =>
                  setOpen(false)
                }
                className="
                  rounded-full
                  p-1.5
                  text-white/60
                  transition
                  hover:bg-white/10
                  hover:text-white
                "
                aria-label="Close notifications"
              >
                <X className="h-4 w-4" />
              </button>

            </div>
          </div>


          {/* =========================================
              CONTENT
          ========================================= */}

          <div className="max-h-[480px] overflow-y-auto">

            {loading ? (
              <div className="space-y-3 p-4">

                {[1, 2, 3].map(
                  (item) => (
                    <div
                      key={item}
                      className="
                        animate-pulse
                        rounded-2xl
                        bg-gray-100
                        p-4
                      "
                    >
                      <div className="h-4 w-3/4 rounded bg-gray-200" />

                      <div className="mt-2 h-3 w-full rounded bg-gray-200" />

                      <div className="mt-2 h-3 w-1/2 rounded bg-gray-200" />
                    </div>
                  )
                )}

              </div>
            ) : notifications.length === 0 ? (

              /* =======================================
                 EMPTY STATE
              ======================================= */

              <div className="px-6 py-12 text-center">

                <div
                  className="
                    mx-auto
                    flex
                    h-14
                    w-14
                    items-center
                    justify-center
                    rounded-full
                    bg-black
                    text-white
                  "
                >
                  <Bell className="h-6 w-6" />
                </div>

                <h4 className="mt-4 text-sm font-black">
                  No notifications
                </h4>

                <p className="mx-auto mt-2 max-w-[250px] text-xs leading-5 text-black/45">
                  Important updates about your
                  CONNECTFUND activity will appear here.
                </p>

              </div>

            ) : (

              /* =======================================
                 NOTIFICATION LIST
              ======================================= */

              <div>

                {notifications.map(
                  (notification) => (
                    <div
                      key={notification._id}
                      className={`
                        group
                        relative
                        border-b
                        border-black/5
                        px-4
                        py-4
                        transition
                        hover:bg-black/[0.025]
                        ${
                          !notification.isRead
                            ? "bg-orange-50/60"
                            : "bg-white"
                        }
                      `}
                    >

                      <button
                        type="button"
                        onClick={() =>
                          handleNotificationClick(
                            notification
                          )
                        }
                        className="
                          flex
                          w-full
                          gap-3
                          text-left
                        "
                      >

                        {/* ICON */}

                        <div
                          className="
                            mt-0.5
                            flex
                            h-10
                            w-10
                            shrink-0
                            items-center
                            justify-center
                            rounded-full
                            bg-black/[0.05]
                          "
                        >
                          <NotificationIcon
                            type={
                              notification.type
                            }
                          />
                        </div>


                        {/* CONTENT */}

                        <div className="min-w-0 flex-1">

                          <div className="flex items-start gap-2">

                            <p
                              className={`
                                text-xs
                                leading-5
                                ${
                                  notification.isRead
                                    ? "font-semibold text-black/70"
                                    : "font-black text-black"
                                }
                              `}
                            >
                              {notification.title}
                            </p>

                            {!notification.isRead && (
                              <span
                                className="
                                  mt-1.5
                                  h-2
                                  w-2
                                  shrink-0
                                  rounded-full
                                  bg-orange-500
                                "
                              />
                            )}

                          </div>

                          <p className="mt-1 text-[11px] leading-5 text-black/50">
                            {notification.message}
                          </p>

                          <p className="mt-2 text-[10px] font-bold text-black/30">
                            {formatNotificationTime(
                              notification.createdAt
                            )}
                          </p>

                        </div>

                      </button>


                      {/* DELETE */}

                      <button
                        type="button"
                        onClick={() =>
                          deleteNotification(
                            notification._id
                          )
                        }
                        className="
                          absolute
                          right-3
                          top-3
                          rounded-lg
                          p-1.5
                          text-black/20
                          opacity-0
                          transition
                          hover:bg-red-50
                          hover:text-red-500
                          group-hover:opacity-100
                        "
                        title="Delete notification"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>

                    </div>
                  )
                )}

              </div>
            )}

          </div>


          {/* =========================================
              FOOTER
          ========================================= */}

          {notifications.length > 0 && (
            <div
              className="
                border-t
                border-black/10
                bg-gray-50
                px-4
                py-3
              "
            >

              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  navigate("/notifications");
                }}
                className="
                  flex
                  w-full
                  items-center
                  justify-center
                  gap-2
                  rounded-xl
                  bg-black
                  px-4
                  py-2.5
                  text-[11px]
                  font-black
                  text-white
                  transition
                  hover:bg-black/90
                "
              >
                View all notifications

                <ExternalLink className="h-3.5 w-3.5" />
              </button>

            </div>
          )}

        </div>
      )}

    </div>
  );
}