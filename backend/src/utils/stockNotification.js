import pool from "../config/db.js";
import { createNotification } from "../controllers/notification.controller.js";

export const notifyLowStock = async ({
  inventoryId,
  partName,
  partNumber,
  quantity,
  minimumStock,
}) => {
  try {
    const [recipients] = await pool.execute(
      `SELECT id
       FROM users
       WHERE role IN ('admin', 'receptionist')
         AND is_active = 1`,
    );

    const message =
      `${partName} (${partNumber}) is running low. ` +
      `Current quantity: ${quantity}. ` +
      `Minimum stock: ${minimumStock}.`;

    const results = await Promise.allSettled(
      recipients.map((user) =>
        createNotification({
          user_id: user.id,
          title: "Low Stock Alert",
          message,
          notification_type: "warning",
          related_type: "inventory",
          related_id: inventoryId,
        }),
      ),
    );

    results.forEach((result) => {
      if (result.status === "rejected") {
        console.error(
          "Failed to send low-stock notification:",
          result.reason?.message,
        );
      }
    });
  } catch (error) {
    console.error("Low-stock notification error:", error.message);
  }
};
