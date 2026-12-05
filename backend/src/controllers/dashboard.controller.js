import pool from "../config/db.js";

export const getDashboardSummary = async (req, res) => {
  try {
    const [
      [customerRows],
      [vehicleRows],
      [serviceJobRows],
      [orderRows],
      [revenueRows],
      [invoiceRows],
      [inventoryRows],
      [employeeRows],
      [recentOrders],
      [recentServiceJobs],
      [recentPayments],
    ] = await Promise.all([
      pool.execute(`SELECT COUNT(*) AS total_customers FROM customers`),

      pool.execute(`SELECT COUNT(*) AS total_vehicles FROM vehicles`),

      pool.execute(
        `SELECT
          COUNT(*) AS total,
          COALESCE(SUM(status = 'pending'), 0) AS pending,
          COALESCE(SUM(status = 'in_progress'), 0) AS in_progress,
          COALESCE(SUM(status = 'completed'), 0) AS completed,
          COALESCE(SUM(status = 'cancelled'), 0) AS cancelled
         FROM service_jobs`,
      ),

      pool.execute(
        `SELECT
          COUNT(*) AS total,
          COALESCE(SUM(status = 'pending'), 0) AS pending,
          COALESCE(SUM(status = 'approved'), 0) AS approved,
          COALESCE(SUM(status = 'in_progress'), 0) AS in_progress,
          COALESCE(SUM(status = 'completed'), 0) AS completed,
          COALESCE(SUM(status = 'cancelled'), 0) AS cancelled
         FROM orders`,
      ),

      pool.execute(
        `SELECT
          COALESCE(SUM(amount), 0) AS total_revenue,
          COUNT(*) AS total_payments,
          COALESCE(SUM(
            CASE
              WHEN DATE(payment_date) = CURDATE()
              THEN amount
              ELSE 0
            END
          ), 0) AS today_revenue,
          COALESCE(SUM(
            CASE
              WHEN YEAR(payment_date) = YEAR(CURDATE())
                AND MONTH(payment_date) = MONTH(CURDATE())
              THEN amount
              ELSE 0
            END
          ), 0) AS monthly_revenue
         FROM payments`,
      ),

      pool.execute(
        `SELECT
          COUNT(*) AS total,
          COALESCE(SUM(status = 'unpaid'), 0) AS unpaid,
          COALESCE(SUM(status = 'partially_paid'), 0) AS partially_paid,
          COALESCE(SUM(status = 'paid'), 0) AS paid,
          COALESCE(SUM(status = 'void'), 0) AS voided,
          COALESCE(SUM(
          CASE
          WHEN status != 'void' THEN balance_due
          ELSE 0
          END
          ), 0) AS total_balance_due
         FROM invoices`,
      ),

      pool.execute(
        `SELECT
          COUNT(*) AS total_parts,
          COALESCE(SUM(quantity), 0) AS total_stock_units,
          COALESCE(SUM(
            quantity <= minimum_stock
          ), 0) AS low_stock_parts,
          COALESCE(SUM(
            quantity = 0
          ), 0) AS out_of_stock_parts
         FROM inventory`,
      ),

      pool.execute(
        `SELECT
          COUNT(*) AS total_employees,
          COALESCE(SUM(employment_status = 'active'), 0) AS active,
          COALESCE(SUM(employment_status = 'on_leave'), 0) AS on_leave,
          COALESCE(SUM(employment_status = 'terminated'), 0) AS terminated_count
         FROM employees`,
      ),

      pool.execute(
        `SELECT
          o.id,
          o.order_number,
          o.status,
          o.total_amount,
          o.order_date,
          v.plate_number,
          CONCAT(c.first_name, ' ', c.last_name) AS customer_name
         FROM orders o
         LEFT JOIN vehicles v ON o.vehicle_id = v.id
         LEFT JOIN customers c ON v.customer_id = c.id
         ORDER BY o.created_at DESC, o.id DESC
         LIMIT 5`,
      ),

      pool.execute(
        `SELECT
          sj.id,
          sj.status,
          sj.job_description,
          sj.start_date,
          sj.created_at,
          v.plate_number,
          CONCAT(c.first_name, ' ', c.last_name) AS customer_name
         FROM service_jobs sj
         LEFT JOIN vehicles v ON sj.vehicle_id = v.id
         LEFT JOIN customers c ON v.customer_id = c.id
         ORDER BY sj.created_at DESC, sj.id DESC
         LIMIT 5`,
      ),

      pool.execute(
        `SELECT
          p.id,
          p.invoice_id,
          p.amount,
          p.payment_method,
          p.payment_date,
          i.invoice_number
         FROM payments p
         LEFT JOIN invoices i ON p.invoice_id = i.id
         ORDER BY p.payment_date DESC, p.id DESC
         LIMIT 5`,
      ),
    ]);

    return res.status(200).json({
      status: "success",
      dashboard: {
        customers: customerRows[0],
        vehicles: vehicleRows[0],
        service_jobs: serviceJobRows[0],
        orders: orderRows[0],
        revenue: revenueRows[0],
        invoices: invoiceRows[0],
        inventory: inventoryRows[0],
        employees: employeeRows[0],
        recent_activity: {
          orders: recentOrders,
          service_jobs: recentServiceJobs,
          payments: recentPayments,
        },
      },
    });
  } catch (error) {
    console.error("Dashboard summary error:", error);

    return res.status(500).json({
      status: "error",
      message: "Failed to retrieve dashboard summary",
    });
  }
};
