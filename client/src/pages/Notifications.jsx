import {
  Bell,
  CheckCheck,
  Trash2,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  FileCheck2,
  FileX2,
  IndianRupee,
  MessageCircle,
  CalendarDays,
  Info,
} from "lucide-react";

import {
  useNavigate,
} from "react-router-dom";

import {
  useNotifications,
} from "../context/NotificationContext";

function NotificationIcon({ type }) {
  switch (type) {
    case "IDEA_VERIFIED":
      return (
        <CheckCircle2 className="h-6 w-6 text-emerald-600" />
      );

    case "IDEA_REJECTED":
      return (
        <XCircle className="h-6 w-6 text-red-500" />
      );

    case "DOCUMENT_ACCEPTED":
      return (
        <FileCheck2 className="h-6 w-6 text-emerald-600" />
      );

    case "DOCUMENT_REJECTED":
      return (
        <FileX2 className="h-6 w-6 text-red-500" />
      );

    case "NEW_INVESTMENT":
    case "INVESTMENT_CONFIRMED":
      return (
        <IndianRupee className="h-6 w-6 text-orange-600" />
      );

    case "NEW_MESSAGE":
      return (
        <MessageCircle className="h-6 w-6 text-blue-600" />
      );

    case "MEETING_REQUEST":
    case "MEETING_CONFIRMED":
      return (
        <CalendarDays className="h-6 w-6 text-purple-600" />
      );

    default:
      return (
        <Info className="h-6 w-6 text-gray-600" />
      );
  }
}

function formatDate(date) {
  if (!date) return "";

  return new Date(date).toLocaleString(
    "en-IN",
    {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }
  );
}

export default function Notifications() {
  const navigate = useNavigate();

  const {
    notifications,
    unreadCount,
    loading,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    deleteAllNotifications,
  } = useNotifications();

  async function handleClick(notification) {
    if (!notification.isRead) {
      await markAsRead(
        notification._id
      );
    }

    if (notification.actionUrl) {
      navigate(
        notification.actionUrl
      );
    }
  }

  return (
    <main className="min-h-screen bg-[#f7f3ea] px-4 py-10">
      <div className="mx-auto max-w-4xl">

        {/* HEADER */}

        <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">

          <div>
            <button
              type="button"
              onClick={() =>
                navigate(-1)
              }
              className="mb-5 flex items-center gap-2 text-xs font-black text-black/50 transition hover:text-black"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </button>

            <div className="flex items-center gap-3">

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-black text-white">
                <Bell className="h-6 w-6" />
              </div>

              <div>
                <h1 className="text-2xl font-black tracking-tight sm:text-3xl">
                  Notifications
                </h1>

                <p className="mt-1 text-sm text-black/50">
                  Stay updated with your CONNECTFUND activity.
                </p>
              </div>

            </div>
          </div>

          <div className="flex gap-2">

            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllAsRead}
                className="flex items-center gap-2 rounded-xl bg-black px-4 py-3 text-xs font-black text-white transition hover:bg-black/90"
              >
                <CheckCheck className="h-4 w-4" />
                Mark all as read
              </button>
            )}

            {notifications.length > 0 && (
              <button
                type="button"
                onClick={deleteAllNotifications}
                className="flex items-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-3 text-xs font-black text-red-500 transition hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" />
                Clear all
              </button>
            )}

          </div>

        </div>


        {/* CONTENT */}

        <div className="overflow-hidden rounded-3xl border border-black/10 bg-white shadow-sm">

          {loading ? (

            <div className="space-y-4 p-6">

              {[1, 2, 3].map(
                (item) => (
                  <div
                    key={item}
                    className="animate-pulse rounded-2xl bg-gray-100 p-5"
                  >
                    <div className="h-5 w-1/3 rounded bg-gray-200" />
                    <div className="mt-3 h-4 w-full rounded bg-gray-200" />
                    <div className="mt-2 h-4 w-2/3 rounded bg-gray-200" />
                  </div>
                )
              )}

            </div>

          ) : notifications.length === 0 ? (

            <div className="px-6 py-20 text-center">

              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-black text-white">
                <Bell className="h-7 w-7" />
              </div>

              <h2 className="mt-5 text-lg font-black">
                You're all caught up
              </h2>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-black/45">
                You don't have any notifications right now.
                We'll show important updates here.
              </p>

            </div>

          ) : (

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
                      p-5
                      transition
                      hover:bg-black/[0.02]
                      ${
                        !notification.isRead
                          ? "bg-orange-50/50"
                          : "bg-white"
                      }
                    `}
                  >

                    <div className="flex gap-4">

                      {/* ICON */}

                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-black/[0.05]">
                        <NotificationIcon
                          type={
                            notification.type
                          }
                        />
                      </div>


                      {/* DETAILS */}

                      <button
                        type="button"
                        onClick={() =>
                          handleClick(
                            notification
                          )
                        }
                        className="min-w-0 flex-1 text-left"
                      >

                        <div className="flex items-center gap-2">

                          <h3
                            className={`text-sm ${
                              notification.isRead
                                ? "font-semibold text-black/70"
                                : "font-black text-black"
                            }`}
                          >
                            {notification.title}
                          </h3>

                          {!notification.isRead && (
                            <span className="h-2.5 w-2.5 rounded-full bg-orange-500" />
                          )}

                        </div>

                        <p className="mt-2 text-sm leading-6 text-black/55">
                          {notification.message}
                        </p>

                        <p className="mt-3 text-xs font-bold text-black/30">
                          {formatDate(
                            notification.createdAt
                          )}
                        </p>

                      </button>


                      {/* DELETE */}

                      <button
                        type="button"
                        onClick={() =>
                          deleteNotification(
                            notification._id
                          )
                        }
                        className="self-start rounded-xl p-2 text-black/20 opacity-0 transition hover:bg-red-50 hover:text-red-500 group-hover:opacity-100"
                        title="Delete notification"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>

                    </div>

                  </div>
                )
              )}

            </div>
          )}

        </div>

      </div>
    </main>
  );
}