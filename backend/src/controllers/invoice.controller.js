import pool from "../config/db.js";
import { randomBytes } from "crypto";
import { createNotification } from "./notification.controller.js";

// Notify all active administrators and receptionists.
// Notification failures must never interrupt invoice or payment operations.
const notifyActiveManagementUsers = async ({
  title,
  message,
  notification_type = "info",
  related_type,
  related_id,
}) => {
  try {
    const [recipients] = await pool.execute(
      `SELECT id
       FROM users
       WHERE role IN ('admin', 'receptionist')
         AND is_active = 1`,
    );

    const results = await Promise.allSettled(
      recipients.map((user) =>
        createNotification({
          user_id: user.id,
          title,
          message,
          notification_type,
          related_type,
          related_id,
        }),
      ),
    );

    results.forEach((result) => {
      if (result.status === "rejected") {
        console.error(
          "Failed to send an invoice notification:",
          result.reason?.message,
        );
      }
    });
  } catch (error) {
    console.error("Invoice notification error:", error.message);
  }
};

// Validate YYYY-MM-DD dates
const isValidDate = (value) => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00Z`);

  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
};

// Create an invoice from a completed order
export const createInvoice = async (req, res) => {
  const { order_id, due_date, notes } = req.body;

  const orderId = Number(order_id);

  if (!Number.isSafeInteger(orderId) || orderId <= 0) {
    return res.status(400).json({
      status: "error",
      message: "A valid order_id is required",
    });
  }

  if (due_date !== undefined && due_date !== null && !isValidDate(due_date)) {
    return res.status(400).json({
      status: "error",
      message: "Due date must be a valid YYYY-MM-DD date",
    });
  }

  if (notes !== undefined && notes !== null && typeof notes !== "string") {
    return res.status(400).json({
      status: "error",
      message: "Notes must be a string or null",
    });
  }

  let connection;

  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();

    // Lock the order during invoice generation
    const [orders] = await connection.execute(
      `SELECT id, order_number, status, total_amount
       FROM orders
       WHERE id = ?
       FOR UPDATE`,
      [orderId],
    );

    if (orders.length === 0) {
      await connection.rollback();

      return res.status(404).json({
        status: "error",
        message: "Order not found",
      });
    }

    const order = orders[0];

    // Only completed orders can be invoiced
    if (order.status !== "completed") {
      await connection.rollback();

      return res.status(400).json({
        status: "error",
        message: "Only completed orders can be invoiced",
      });
    }

    // Prevent duplicate invoices
    const [existingInvoices] = await connection.execute(
      `SELECT id
       FROM invoices
       WHERE order_id = ?
       FOR UPDATE`,
      [orderId],
    );

    if (existingInvoices.length > 0) {
      await connection.rollback();

      return res.status(409).json({
        status: "error",
        message: "An invoice already exists for this order",
      });
    }

    // Retrieve original order items
    const [items] = await connection.execute(
      `SELECT
         item_type,
         description,
         quantity,
         unit_price,
         subtotal
       FROM order_items
       WHERE order_id = ?
       ORDER BY id ASC`,
      [orderId],
    );

    if (items.length === 0) {
      await connection.rollback();

      return res.status(400).json({
        status: "error",
        message: "Cannot invoice an order without items",
      });
    }

    // Calculate using cents to avoid floating-point errors
    const subtotalCents = items.reduce(
      (total, item) => total + Math.round(Number(item.subtotal) * 100),
      0,
    );

    const orderTotalCents = Math.round(Number(order.total_amount) * 100);

    if (subtotalCents !== orderTotalCents) {
      await connection.rollback();

      return res.status(409).json({
        status: "error",
        message: "Order total does not match its item subtotals",
      });
    }

    const subtotal = subtotalCents / 100;
    const taxAmount = 0;
    const totalAmount = subtotal;
    const balanceDue = totalAmount;

    const invoiceNumber = `INV-${Date.now()}-${randomBytes(3).toString("hex").toUpperCase()}`;

    // Create invoice
    const [invoiceResult] = await connection.execute(
      `INSERT INTO invoices (
         invoice_number,
         order_id,
         subtotal,
         tax_amount,
         total_amount,
         amount_paid,
         balance_due,
         status,
         issue_date,
         due_date,
         notes,
         created_by
       )
       VALUES (?, ?, ?, ?, ?, 0, ?, 'unpaid', CURDATE(), ?, ?, ?)`,
      [
        invoiceNumber,
        orderId,
        subtotal,
        taxAmount,
        totalAmount,
        balanceDue,
        due_date ?? null,
        notes ?? null,
        req.user.id,
      ],
    );

    const invoiceId = invoiceResult.insertId;

    // Save a snapshot of every order item
    for (const item of items) {
      await connection.execute(
        `INSERT INTO invoice_items (
           invoice_id,
           item_type,
           description,
           quantity,
           unit_price,
           subtotal
         )
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          invoiceId,
          item.item_type,
          item.description,
          item.quantity,
          item.unit_price,
          item.subtotal,
        ],
      );
    }

    // Retrieve saved invoice items
    const [invoiceItems] = await connection.execute(
      `SELECT *
       FROM invoice_items
       WHERE invoice_id = ?
       ORDER BY id ASC`,
      [invoiceId],
    );

    await connection.commit();

    // Notify management that a new invoice was created.
    await notifyActiveManagementUsers({
      title: "New Invoice Created",
      message: `Invoice ${invoiceNumber} has been created for order ${order.order_number}.`,
      notification_type: "info",
      related_type: "invoice",
      related_id: invoiceId,
    });

    return res.status(201).json({
      status: "success",
      message: "Invoice created successfully",
      invoice: {
        id: invoiceId,
        invoice_number: invoiceNumber,
        order_id: orderId,
        order_number: order.order_number,
        subtotal: subtotal.toFixed(2),
        tax_amount: taxAmount.toFixed(2),
        total_amount: totalAmount.toFixed(2),
        amount_paid: "0.00",
        balance_due: balanceDue.toFixed(2),
        status: "unpaid",
        items: invoiceItems,
      },
    });
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }

    console.error("Failed to create invoice:", error.message);

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        status: "error",
        message: "An invoice already exists for this order",
      });
    }

    return res.status(500).json({
      status: "error",
      message: "Failed to create invoice",
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
};

// Get all invoices
export const getInvoices = async (req, res) => {
  try {
    const [invoices] = await pool.execute(
      `SELECT
         i.id,
         i.invoice_number,
         i.order_id,
         o.order_number,
         o.vehicle_id,
         v.plate_number,
         i.subtotal,
         i.tax_amount,
         i.total_amount,
         i.amount_paid,
         i.balance_due,
         i.status,
         i.issue_date,
         i.due_date,
         i.created_at
       FROM invoices i
       INNER JOIN orders o ON i.order_id = o.id
       INNER JOIN vehicles v ON o.vehicle_id = v.id
       ORDER BY i.created_at DESC`,
    );

    return res.status(200).json({
      status: "success",
      count: invoices.length,
      invoices,
    });
  } catch (error) {
    console.error("Failed to retrieve invoices:", error.message);

    return res.status(500).json({
      status: "error",
      message: "Failed to retrieve invoices",
    });
  }
};

// Get one invoice with its items and order details
export const getInvoiceById = async (req, res) => {
  const invoiceId = Number(req.params.id);

  if (!Number.isSafeInteger(invoiceId) || invoiceId <= 0) {
    return res.status(400).json({
      status: "error",
      message: "Invalid invoice ID",
    });
  }

  try {
    const [invoices] = await pool.execute(
      `SELECT
         i.*,
         o.order_number,
         o.vehicle_id,
         v.plate_number
       FROM invoices i
       INNER JOIN orders o ON i.order_id = o.id
       INNER JOIN vehicles v ON o.vehicle_id = v.id
       WHERE i.id = ?`,
      [invoiceId],
    );

    if (invoices.length === 0) {
      return res.status(404).json({
        status: "error",
        message: "Invoice not found",
      });
    }

    const [items] = await pool.execute(
      `SELECT *
       FROM invoice_items
       WHERE invoice_id = ?
       ORDER BY id ASC`,
      [invoiceId],
    );

    return res.status(200).json({
      status: "success",
      invoice: {
        ...invoices[0],
        items,
      },
    });
  } catch (error) {
    console.error("Failed to retrieve invoice:", error.message);

    return res.status(500).json({
      status: "error",
      message: "Failed to retrieve invoice",
    });
  }
};

// Update invoice details
export const updateInvoice = async (req, res) => {
  const invoiceId = Number(req.params.id);
  const { due_date, notes } = req.body;

  if (!Number.isSafeInteger(invoiceId) || invoiceId <= 0) {
    return res.status(400).json({
      status: "error",
      message: "Invalid invoice ID",
    });
  }

  if (due_date === undefined && notes === undefined) {
    return res.status(400).json({
      status: "error",
      message: "At least one field is required",
    });
  }

  if (due_date !== undefined && due_date !== null && !isValidDate(due_date)) {
    return res.status(400).json({
      status: "error",
      message: "Due date must be a valid YYYY-MM-DD date or null",
    });
  }

  if (notes !== undefined && notes !== null && typeof notes !== "string") {
    return res.status(400).json({
      status: "error",
      message: "Notes must be a string or null",
    });
  }

  let connection;

  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();

    const [invoices] = await connection.execute(
      `SELECT id, status
       FROM invoices
       WHERE id = ?
       FOR UPDATE`,
      [invoiceId],
    );

    if (invoices.length === 0) {
      await connection.rollback();

      return res.status(404).json({
        status: "error",
        message: "Invoice not found",
      });
    }

    if (invoices[0].status !== "unpaid") {
      await connection.rollback();

      return res.status(400).json({
        status: "error",
        message: "Only unpaid invoices can be updated",
      });
    }

    const updates = [];
    const values = [];

    if (due_date !== undefined) {
      updates.push("due_date = ?");
      values.push(due_date);
    }

    if (notes !== undefined) {
      updates.push("notes = ?");
      values.push(notes);
    }

    values.push(invoiceId);

    await connection.execute(
      `UPDATE invoices
       SET ${updates.join(", ")}
       WHERE id = ?`,
      values,
    );

    await connection.commit();

    const [updatedInvoices] = await pool.execute(
      `SELECT *
       FROM invoices
       WHERE id = ?`,
      [invoiceId],
    );

    return res.status(200).json({
      status: "success",
      message: "Invoice updated successfully",
      invoice: updatedInvoices[0],
    });
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }

    console.error("Failed to update invoice:", error.message);

    return res.status(500).json({
      status: "error",
      message: "Failed to update invoice",
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
};

// Void an unpaid invoice
export const voidInvoice = async (req, res) => {
  const invoiceId = Number(req.params.id);

  if (!Number.isSafeInteger(invoiceId) || invoiceId <= 0) {
    return res.status(400).json({
      status: "error",
      message: "Invalid invoice ID",
    });
  }

  let connection;

  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();

    const [invoices] = await connection.execute(
      `SELECT id, invoice_number, status
       FROM invoices
       WHERE id = ?
       FOR UPDATE`,
      [invoiceId],
    );

    if (invoices.length === 0) {
      await connection.rollback();

      return res.status(404).json({
        status: "error",
        message: "Invoice not found",
      });
    }

    const invoice = invoices[0];

    if (invoice.status !== "unpaid") {
      await connection.rollback();

      return res.status(400).json({
        status: "error",
        message: "Only unpaid invoices can be voided",
      });
    }

    await connection.execute(
      `UPDATE invoices
       SET status = 'void'
       WHERE id = ?`,
      [invoiceId],
    );

    await connection.commit();

    return res.status(200).json({
      status: "success",
      message: "Invoice voided successfully",
      invoice: {
        id: invoiceId,
        invoice_number: invoice.invoice_number,
        status: "void",
      },
    });
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }

    console.error("Failed to void invoice:", error.message);

    return res.status(500).json({
      status: "error",
      message: "Failed to void invoice",
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
};

// Record a payment against an invoice
export const recordPayment = async (req, res) => {
  const invoiceId = Number(req.params.id);

  const { amount, payment_method, transaction_reference, notes } = req.body;

  if (!Number.isSafeInteger(invoiceId) || invoiceId <= 0) {
    return res.status(400).json({
      status: "error",
      message: "Invalid invoice ID",
    });
  }

  if (
    typeof amount !== "number" ||
    !Number.isFinite(amount) ||
    amount <= 0 ||
    Math.abs(amount * 100 - Math.round(amount * 100)) > 0.000001
  ) {
    return res.status(400).json({
      status: "error",
      message:
        "Payment amount must be a positive number with at most two decimal places",
    });
  }

  const validMethods = ["cash", "card", "bank_transfer", "mobile_money"];

  if (!validMethods.includes(payment_method)) {
    return res.status(400).json({
      status: "error",
      message: "Invalid payment method",
    });
  }

  if (
    transaction_reference !== undefined &&
    transaction_reference !== null &&
    (typeof transaction_reference !== "string" ||
      transaction_reference.length > 100)
  ) {
    return res.status(400).json({
      status: "error",
      message:
        "Transaction reference must be a string of at most 100 characters or null",
    });
  }

  if (notes !== undefined && notes !== null && typeof notes !== "string") {
    return res.status(400).json({
      status: "error",
      message: "Notes must be a string or null",
    });
  }

  let connection;

  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();

    // Lock invoice to prevent simultaneous overpayments
    const [invoices] = await connection.execute(
      `SELECT
         id,
         invoice_number,
         total_amount,
         amount_paid,
         balance_due,
         status
       FROM invoices
       WHERE id = ?
       FOR UPDATE`,
      [invoiceId],
    );

    if (invoices.length === 0) {
      await connection.rollback();

      return res.status(404).json({
        status: "error",
        message: "Invoice not found",
      });
    }

    const invoice = invoices[0];

    if (invoice.status === "void") {
      await connection.rollback();

      return res.status(400).json({
        status: "error",
        message: "Cannot record payment for a void invoice",
      });
    }

    if (invoice.status === "paid") {
      await connection.rollback();

      return res.status(400).json({
        status: "error",
        message: "This invoice is already fully paid",
      });
    }

    const paymentCents = Math.round(amount * 100);
    const paidCents = Math.round(Number(invoice.amount_paid) * 100);
    const balanceCents = Math.round(Number(invoice.balance_due) * 100);

    if (paymentCents > balanceCents) {
      await connection.rollback();

      return res.status(400).json({
        status: "error",
        message: `Payment exceeds outstanding balance of ${(balanceCents / 100).toFixed(2)}`,
      });
    }

    const newPaidCents = paidCents + paymentCents;
    const newBalanceCents = balanceCents - paymentCents;

    const newStatus = newBalanceCents === 0 ? "paid" : "partially_paid";

    // Save payment record
    const [paymentResult] = await connection.execute(
      `INSERT INTO payments (
         invoice_id,
         amount,
         payment_method,
         transaction_reference,
         notes,
         received_by
       )
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        invoiceId,
        amount,
        payment_method,
        transaction_reference ?? null,
        notes ?? null,
        req.user.id,
      ],
    );

    // Update invoice balance and status
    await connection.execute(
      `UPDATE invoices
       SET amount_paid = ?,
           balance_due = ?,
           status = ?
       WHERE id = ?`,
      [
        (newPaidCents / 100).toFixed(2),
        (newBalanceCents / 100).toFixed(2),
        newStatus,
        invoiceId,
      ],
    );

    await connection.commit();

    // Notify management that a payment was received.
    await notifyActiveManagementUsers({
      title: "Payment Received",
      message: `A payment of ${(paymentCents / 100).toFixed(2)} was received for invoice ${invoice.invoice_number}.`,
      notification_type: newStatus === "paid" ? "success" : "info",
      related_type: "invoice",
      related_id: invoiceId,
    });

    // Send an additional notification when the invoice is fully paid.
    if (newStatus === "paid") {
      await notifyActiveManagementUsers({
        title: "Invoice Fully Paid",
        message: `Invoice ${invoice.invoice_number} has been fully paid.`,
        notification_type: "success",
        related_type: "invoice",
        related_id: invoiceId,
      });
    }

    return res.status(201).json({
      status: "success",
      message: "Payment recorded successfully",
      payment: {
        id: paymentResult.insertId,
        invoice_id: invoiceId,
        invoice_number: invoice.invoice_number,
        amount: (paymentCents / 100).toFixed(2),
        payment_method,
      },
      invoice: {
        id: invoiceId,
        amount_paid: (newPaidCents / 100).toFixed(2),
        balance_due: (newBalanceCents / 100).toFixed(2),
        status: newStatus,
      },
    });
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }

    console.error("Failed to record payment:", error.message);

    return res.status(500).json({
      status: "error",
      message: "Failed to record payment",
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
};

// Get payment history for an invoice
export const getInvoicePayments = async (req, res) => {
  const invoiceId = Number(req.params.id);

  if (!Number.isSafeInteger(invoiceId) || invoiceId <= 0) {
    return res.status(400).json({
      status: "error",
      message: "Invalid invoice ID",
    });
  }

  try {
    const [invoices] = await pool.execute(
      `SELECT id, invoice_number
       FROM invoices
       WHERE id = ?`,
      [invoiceId],
    );

    if (invoices.length === 0) {
      return res.status(404).json({
        status: "error",
        message: "Invoice not found",
      });
    }

    const [payments] = await pool.execute(
      `SELECT
         p.id,
         p.invoice_id,
         p.amount,
         p.payment_method,
         p.transaction_reference,
         p.notes,
         p.received_by,
         u.first_name,
         u.last_name,
         p.payment_date,
         p.created_at
       FROM payments p
       LEFT JOIN users u ON p.received_by = u.id
       WHERE p.invoice_id = ?
       ORDER BY p.payment_date DESC, p.id DESC`,
      [invoiceId],
    );

    return res.status(200).json({
      status: "success",
      invoice: invoices[0],
      count: payments.length,
      payments,
    });
  } catch (error) {
    console.error("Failed to retrieve payment history:", error.message);

    return res.status(500).json({
      status: "error",
      message: "Failed to retrieve payment history",
    });
  }
};
