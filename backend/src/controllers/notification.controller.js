import pool from "../config/db.js";

// Create a notification for a specific user.
// This helper is used internally by other controllers.
export const createNotification = async ({
  user_id,
  title,
  message,
  notification_type = "info",
  related_type = null,
  related_id = null,
}) => {
  const validTypes = ["info", "success", "warning", "alert"];

  if (
    !Number.isSafeInteger(Number(user_id)) ||
    Number(user_id) <= 0 ||
    typeof title !== "string" ||
    !title.trim() ||
    typeof message !== "string" ||
    !message.trim() ||
    !validTypes.includes(notification_type)
  ) {
    throw new Error("Invalid notification data");
  }

  const [result] = await pool.execute(
    `INSERT INTO notifications
      (user_id, title, message, notification_type, related_type, related_id)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      Number(user_id),
      title.trim(),
      message.trim(),
      notification_type,
      related_type,
      related_id,
    ],
  );

  return result.insertId;
};

// Get notifications belonging to the logged-in user.
export const getNotifications = async (req, res) => {
  try {
    const userId = req.user.id;
    const { is_read } = req.query;

    if (is_read !== undefined && !["0", "1"].includes(is_read)) {
      return res.status(400).json({
        status: "error",
        message: "is_read must be 0 or 1",
      });
    }

    let sql = `
      SELECT *
      FROM notifications
      WHERE user_id = ?
    `;

    const params = [userId];

    if (is_read !== undefined) {
      sql += " AND is_read = ?";
      params.push(Number(is_read));
    }

    sql += " ORDER BY created_at DESC, id DESC";

    const [notifications] = await pool.execute(sql, params);

    return res.status(200).json({
      status: "success",
      count: notifications.length,
      notifications,
    });
  } catch (error) {
    console.error("Get notifications error:", error);

    return res.status(500).json({
      status: "error",
      message: "Failed to retrieve notifications",
    });
  }
};

// Get unread notification count.
export const getUnreadNotificationCount = async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT COUNT(*) AS unread_count
       FROM notifications
       WHERE user_id = ? AND is_read = 0`,
      [req.user.id],
    );

    return res.status(200).json({
      status: "success",
      unread_count: Number(rows[0].unread_count),
    });
  } catch (error) {
    console.error("Unread notification count error:", error);

    return res.status(500).json({
      status: "error",
      message: "Failed to retrieve unread notification count",
    });
  }
};

// Mark one notification as read.
export const markNotificationAsRead = async (req, res) => {
  try {
    const notificationId = Number(req.params.id);

    if (!Number.isSafeInteger(notificationId) || notificationId <= 0) {
      return res.status(400).json({
        status: "error",
        message: "Invalid notification ID",
      });
    }

    const [result] = await pool.execute(
      `UPDATE notifications
       SET is_read = 1
       WHERE id = ? AND user_id = ?`,
      [notificationId, req.user.id],
    );

    if (result.affectedRows === 0) {
      const [existing] = await pool.execute(
        `SELECT id
         FROM notifications
         WHERE id = ? AND user_id = ?`,
        [notificationId, req.user.id],
      );

      if (existing.length === 0) {
        return res.status(404).json({
          status: "error",
          message: "Notification not found",
        });
      }
    }

    return res.status(200).json({
      status: "success",
      message: "Notification marked as read",
    });
  } catch (error) {
    console.error("Mark notification as read error:", error);

    return res.status(500).json({
      status: "error",
      message: "Failed to update notification",
    });
  }
};

// Mark all notifications belonging to the logged-in user as read.
export const markAllNotificationsAsRead = async (req, res) => {
  try {
    const [result] = await pool.execute(
      `UPDATE notifications
       SET is_read = 1
       WHERE user_id = ? AND is_read = 0`,
      [req.user.id],
    );

    return res.status(200).json({
      status: "success",
      message: "All notifications marked as read",
      updated_count: result.affectedRows,
    });
  } catch (error) {
    console.error("Mark all notifications as read error:", error);

    return res.status(500).json({
      status: "error",
      message: "Failed to update notifications",
    });
  }
};

// Delete one notification belonging to the logged-in user.
export const deleteNotification = async (req, res) => {
  try {
    const notificationId = Number(req.params.id);

    if (!Number.isSafeInteger(notificationId) || notificationId <= 0) {
      return res.status(400).json({
        status: "error",
        message: "Invalid notification ID",
      });
    }

    const [result] = await pool.execute(
      `DELETE FROM notifications
       WHERE id = ? AND user_id = ?`,
      [notificationId, req.user.id],
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        status: "error",
        message: "Notification not found",
      });
    }

    return res.status(200).json({
      status: "success",
      message: "Notification deleted successfully",
    });
  } catch (error) {
    console.error("Delete notification error:", error);

    return res.status(500).json({
      status: "error",
      message: "Failed to delete notification",
    });
  }
};
