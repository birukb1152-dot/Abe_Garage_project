import express from "express";

import {
  createInvoice,
  getInvoices,
  getInvoiceById,
  updateInvoice,
  voidInvoice,
  recordPayment,
  getInvoicePayments,
} from "../controllers/invoice.controller.js";

import authenticate from "../middleware/auth.middleware.js";
import authorizeRoles from "../middleware/role.middleware.js";

const router = express.Router();

// Only administrators and receptionists can manage invoices
router.use(authenticate, authorizeRoles("admin", "receptionist"));

// Invoice management
router.post("/", createInvoice);
router.get("/", getInvoices);
router.get("/:id", getInvoiceById);
router.put("/:id", updateInvoice);
router.patch("/:id/void", voidInvoice);

// Payment management
router.post("/:id/payments", recordPayment);
router.get("/:id/payments", getInvoicePayments);

export default router;
