import helmet from "helmet";
import rateLimit from "express-rate-limit";
import express from "express";
import cors from "cors";
import pool from "./config/db.js";

import customerRoutes from "./routes/customer.routes.js";
import vehicleRoutes from "./routes/vehicle.routes.js";
import serviceJobRoutes from "./routes/serviceJob.routes.js";
import authRoutes from "./routes/auth.routes.js";
import userRoutes from "./routes/user.routes.js";
import inventoryRoutes from "./routes/inventory.routes.js";

import supplierRoutes from "./routes/supplier.routes.js";
import serviceJobPartsRoutes from "./routes/serviceJobParts.routes.js";
import employeeRoutes from "./routes/employee.routes.js";
import serviceRoutes from "./routes/service.routes.js";
import orderRoutes from "./routes/order.routes.js";
import invoiceRoutes from "./routes/invoice.routes.js";
import notificationRoutes from "./routes/notification.routes.js";
import dashboardRoutes from "./routes/dashboard.routes.js";

import errorHandler from "./middleware/error.middleware.js";
import notFoundHandler from "./middleware/notFound.middleware.js";

const app = express();
app.use(helmet());

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 200,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    status: "error",
    message: "Too many requests. Please try again later.",
  },
});

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    status: "error",
    message: "Too many login attempts. Please try again later.",
  },
});

app.use(cors());

app.use("/api", apiLimiter);
app.use("/api/auth/login", loginLimiter);

app.use(express.json({ limit: "1mb" }));

app.get("/", (req, res) => {
  res.send("Hello from abe garage");
});

app.get("/api/health", async (req, res) => {
  try {
    const [rows] = await pool.execute(`SELECT 
            VERSION() AS server_version,
            DATABASE() AS database_name,
            1 AS test_value
            `);

    res.status(200).json({
      status: "ok",
      database: "connected",
      server: rows[0].server_version,
      database: rows[0].database_name,
      testValue: rows[0].test_value,
    });
  } catch (error) {
    console.error("Database health check failed", error);

    res.status(500).json({
      status: "error",
      database: "disconnected",
      message: "Database health check failed",
    });
  }
});

app.use("/api/auth", authRoutes);
app.use("/api/customers", customerRoutes);
app.use("/api/vehicles", vehicleRoutes);
app.use("/api/service-jobs", serviceJobRoutes);
app.use("/api/users", userRoutes);
app.use("/api/inventory", inventoryRoutes);
app.use("/api/suppliers", supplierRoutes);
app.use("/api/service-job-parts", serviceJobPartsRoutes);
app.use("/api/employees", employeeRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/invoices", invoiceRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/dashboard", dashboardRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
