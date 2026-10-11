import Notification from "../models/Notification.js";

/*
  GET ALL NOTIFICATIONS
  GET /api/notifications
*/
export async function getNotifications(req, res) {
  try {
    const notifications = await Notification.find({
      recipient: req.user._id,
    })
      .populate("sender", "name email role")
      .populate("relatedIdea", "title companyName")
      .populate("relatedInvestment", "amount status")
      .sort({ createdAt: -1 })
      .limit(50);

    const unreadCount = await Notification.countDocuments({
      recipient: req.user._id,
      isRead: false,
    });

    return res.json({
      notifications,
      unreadCount,
    });
  } catch (error) {
    console.error("Get notifications error:", error);

    return res.status(500).json({
      message: "Failed to load notifications.",
    });
  }
}


/*
  GET UNREAD COUNT
  GET /api/notifications/unread-count
*/
export async function getUnreadCount(req, res) {
  try {
    const unreadCount = await Notification.countDocuments({
      recipient: req.user._id,
      isRead: false,
    });

    return res.json({
      unreadCount,
    });
  } catch (error) {
    console.error("Get unread count error:", error);

    return res.status(500).json({
      message: "Failed to get unread notification count.",
    });
  }
}


/*
  MARK ONE NOTIFICATION AS READ
  PATCH /api/notifications/:id/read
*/
export async function markNotificationAsRead(req, res) {
  try {
    const notification = await Notification.findOneAndUpdate(
      {
        _id: req.params.id,
        recipient: req.user._id,
      },
      {
        isRead: true,
      },
      {
        new: true,
      }
    );

    if (!notification) {
      return res.status(404).json({
        message: "Notification not found.",
      });
    }

    return res.json({
      message: "Notification marked as read.",
      notification,
    });
  } catch (error) {
    console.error("Mark notification read error:", error);

    return res.status(500).json({
      message: "Failed to update notification.",
    });
  }
}


/*
  MARK ALL NOTIFICATIONS AS READ
  PATCH /api/notifications/read-all
*/
export async function markAllNotificationsAsRead(req, res) {
  try {
    await Notification.updateMany(
      {
        recipient: req.user._id,
        isRead: false,
      },
      {
        $set: {
          isRead: true,
        },
      }
    );

    return res.json({
      message: "All notifications marked as read.",
    });
  } catch (error) {
    console.error("Mark all notifications read error:", error);

    return res.status(500).json({
      message: "Failed to update notifications.",
    });
  }
}


/*
  DELETE ONE NOTIFICATION
  DELETE /api/notifications/:id
*/
export async function deleteNotification(req, res) {
  try {
    const notification = await Notification.findOneAndDelete({
      _id: req.params.id,
      recipient: req.user._id,
    });

    if (!notification) {
      return res.status(404).json({
        message: "Notification not found.",
      });
    }

    return res.json({
      message: "Notification deleted.",
    });
  } catch (error) {
    console.error("Delete notification error:", error);

    return res.status(500).json({
      message: "Failed to delete notification.",
    });
  }
}


/*
  DELETE ALL NOTIFICATIONS
  DELETE /api/notifications
*/
export async function deleteAllNotifications(req, res) {
  try {
    await Notification.deleteMany({
      recipient: req.user._id,
    });

    return res.json({
      message: "All notifications deleted.",
    });
  } catch (error) {
    console.error("Delete all notifications error:", error);

    return res.status(500).json({
      message: "Failed to delete notifications.",
    });
  }
}


/*
  HELPER FUNCTION

  We will use this function from other controllers
  whenever something important happens.

  Example:

  await createNotification({
    recipient: entrepreneurId,
    type: "IDEA_VERIFIED",
    title: "Business idea verified",
    message: "Your business idea has been verified by CONNECTFUND.",
    relatedIdea: idea._id,
    actionUrl: `/ideas/${idea._id}`,
  });
*/

export async function createNotification({
  recipient,
  sender = null,
  type = "SYSTEM",
  title,
  message,
  relatedIdea = null,
  relatedInvestment = null,
  actionUrl = "",
}) {
  try {
    if (!recipient || !title || !message) {
      console.error(
        "Notification creation failed: recipient, title and message are required."
      );

      return null;
    }

    const notification = await Notification.create({
      recipient,
      sender,
      type,
      title,
      message,
      relatedIdea,
      relatedInvestment,
      actionUrl,
    });

    return notification;
  } catch (error) {
    console.error("Create notification error:", error);

    return null;
  }
}