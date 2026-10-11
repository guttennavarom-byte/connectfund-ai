import express from "express";

import {
  getNotifications,
  getUnreadCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  deleteAllNotifications,
} from "../controllers/notificationController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();


// Get all notifications
router.get("/", protect, getNotifications);


// Get unread notification count
router.get("/unread-count", protect, getUnreadCount);


// Mark all as read
router.patch("/read-all", protect, markAllNotificationsAsRead);


// Mark one as read
router.patch("/:id/read", protect, markNotificationAsRead);


// Delete one
router.delete("/:id", protect, deleteNotification);


// Delete all
router.delete("/", protect, deleteAllNotifications);


export default router;