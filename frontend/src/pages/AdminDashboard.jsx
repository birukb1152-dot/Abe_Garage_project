import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Users,
  Car,
  Wrench,
  ShoppingCart,
  Wallet,
  FileText,
  Package,
  UserCog,
  LogOut,
  RefreshCw,
  Menu,
  X,
  TrendingUp,
  Clock,
  CheckCircle,
  AlertTriangle,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { getDashboardSummary } from "../api/dashboard";

const navigation = [
  { label: "Dashboard", icon: LayoutDashboard },
  { label: "Customers", icon: Users },
  { label: "Vehicles", icon: Car },
  { label: "Service Jobs", icon: Wrench },
  { label: "Orders", icon: ShoppingCart },
  { label: "Invoices", icon: FileText },
  { label: "Inventory", icon: Package },
  { label: "Employees", icon: UserCog },
];

function formatCurrency(value) {
  return new Intl.NumberFormat("en-ET", {
    style: "currency",
    currency: "ETB",
    maximumFractionDigits: 2,
  }).format(Number(value || 0));
}

function StatCard({ title, value, subtitle, icon: Icon, color }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <h3 className="mt-2 text-2xl font-bold text-slate-800">
            {value ?? 0}
          </h3>
          {subtitle && (
            <p className="mt-2 text-xs text-slate-500">{subtitle}</p>
          )}
        </div>

        <div className={`rounded-xl p-3 ${color}`}>
          <Icon size={24} />
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const styles = {
    completed: "bg-green-100 text-green-700",
    approved: "bg-blue-100 text-blue-700",
    pending: "bg-amber-100 text-amber-700",
    in_progress: "bg-purple-100 text-purple-700",
    cancelled: "bg-red-100 text-red-700",
    paid: "bg-green-100 text-green-700",
    unpaid: "bg-red-100 text-red-700",
    partially_paid: "bg-amber-100 text-amber-700",
  };

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold ${
        styles[status] || "bg-slate-100 text-slate-600"
      }`}
    >
      {(status || "unknown").replaceAll("_", " ")}
    </span>
  );
}

function AdminDashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const loadDashboard = async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getDashboardSummary();
      setDashboard(data);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load dashboard information.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const customers = dashboard?.customers;
  const vehicles = dashboard?.vehicles;
  const jobs = dashboard?.service_jobs;
  const orders = dashboard?.orders;
  const revenue = dashboard?.revenue;
  const invoices = dashboard?.invoices;
  const inventory = dashboard?.inventory;
  const employees = dashboard?.employees;
  const activity = dashboard?.recent_activity;

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="flex min-h-screen">
        {mobileMenuOpen && (
          <button
            aria-label="Close navigation"
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          />
        )}

        <aside
          className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-slate-950 text-white transition-transform lg:static lg:translate-x-0 ${
            mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between border-b border-white/10 px-6 py-6">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-600 font-bold">
                AG
              </div>
              <div>
                <h2 className="font-bold">ABE GARAGE</h2>
                <p className="text-xs text-slate-400">Management System</p>
              </div>
            </div>

            <button
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden"
              aria-label="Close menu"
            >
              <X />
            </button>
          </div>

          <div className="px-5 py-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Main Menu
            </p>

            <nav className="mt-4 space-y-1">
              {navigation.map((item, index) => {
                const Icon = item.icon;

                return (
                  <button
                    key={item.label}
                    onClick={() => {
                      setMobileMenuOpen(false);

                     if (item.label === "Customers") {
                       navigate("/admin/customers");
                     } else if (item.label === "Vehicles") {
                       navigate("/admin/vehicles");
                     } else if (item.label === "Service Jobs") {
                       navigate("/admin/service-jobs");
                     } else if (item.label === "Dashboard") {
                       navigate("/admin");
                     }
                    }}
                    className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left text-sm transition ${
                      index === 0
                        ? "bg-red-600 font-semibold text-white"
                        : "text-slate-300 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <Icon size={19} />
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="mt-auto border-t border-white/10 p-5">
            <div className="mb-4">
              <p className="font-semibold">
                {user?.first_name} {user?.last_name}
              </p>
              <p className="text-xs capitalize text-slate-400">{user?.role}</p>
            </div>

            <button
              onClick={logout}
              className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm text-red-300 hover:bg-red-500/10"
            >
              <LogOut size={18} />
              Sign Out
            </button>
          </div>
        </aside>

        <main className="min-w-0 flex-1">
          <header className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="text-slate-600 lg:hidden"
                aria-label="Open navigation"
              >
                <Menu />
              </button>

              <div>
                <h1 className="text-xl font-bold text-slate-800">
                  Dashboard Overview
                </h1>
                <p className="hidden text-xs text-slate-500 sm:block">
                  Welcome to Abe Garage Management System
                </p>
              </div>
            </div>

            <button
              onClick={loadDashboard}
              disabled={loading}
              className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
          </header>

          <div className="space-y-7 p-5 lg:p-8">
            {error && (
              <div className="flex items-center justify-between rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                <span>{error}</span>
                <button onClick={loadDashboard} className="font-semibold">
                  Retry
                </button>
              </div>
            )}

            {loading && !dashboard ? (
              <div className="rounded-xl bg-white p-10 text-center text-slate-500 shadow-sm">
                Loading dashboard information...
              </div>
            ) : dashboard ? (
              <>
                <section>
                  <div className="mb-4">
                    <h2 className="text-lg font-bold text-slate-800">
                      Business Overview
                    </h2>
                    <p className="text-sm text-slate-500">
                      Summary of your garage operations
                    </p>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <StatCard
                      title="Total Customers"
                      value={customers?.total_customers}
                      icon={Users}
                      color="bg-blue-100 text-blue-600"
                    />
                    <StatCard
                      title="Total Vehicles"
                      value={vehicles?.total_vehicles}
                      icon={Car}
                      color="bg-purple-100 text-purple-600"
                    />
                    <StatCard
                      title="Service Jobs"
                      value={jobs?.total}
                      subtitle={`${jobs?.pending || 0} pending`}
                      icon={Wrench}
                      color="bg-amber-100 text-amber-600"
                    />
                    <StatCard
                      title="Total Orders"
                      value={orders?.total}
                      subtitle={`${orders?.completed || 0} completed`}
                      icon={ShoppingCart}
                      color="bg-green-100 text-green-600"
                    />
                  </div>
                </section>

                <section>
                  <div className="mb-4">
                    <h2 className="text-lg font-bold text-slate-800">
                      Financial Overview
                    </h2>
                    <p className="text-sm text-slate-500">
                      Payments and invoice performance
                    </p>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <StatCard
                      title="Total Revenue"
                      value={formatCurrency(revenue?.total_revenue)}
                      subtitle={`${revenue?.total_payments || 0} payments`}
                      icon={Wallet}
                      color="bg-green-100 text-green-600"
                    />
                    <StatCard
                      title="Today's Revenue"
                      value={formatCurrency(revenue?.today_revenue)}
                      icon={TrendingUp}
                      color="bg-blue-100 text-blue-600"
                    />
                    <StatCard
                      title="Monthly Revenue"
                      value={formatCurrency(revenue?.monthly_revenue)}
                      icon={Wallet}
                      color="bg-indigo-100 text-indigo-600"
                    />
                    <StatCard
                      title="Outstanding Balance"
                      value={formatCurrency(invoices?.total_balance_due)}
                      subtitle={`${invoices?.unpaid || 0} unpaid invoices`}
                      icon={FileText}
                      color="bg-red-100 text-red-600"
                    />
                  </div>
                </section>

                <section>
                  <div className="mb-4">
                    <h2 className="text-lg font-bold text-slate-800">
                      Operations Overview
                    </h2>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <StatCard
                      title="Inventory Parts"
                      value={inventory?.total_parts}
                      subtitle={`${inventory?.total_stock_units || 0} units in stock`}
                      icon={Package}
                      color="bg-indigo-100 text-indigo-600"
                    />
                    <StatCard
                      title="Low Stock Parts"
                      value={inventory?.low_stock_parts}
                      icon={AlertTriangle}
                      color="bg-amber-100 text-amber-600"
                    />
                    <StatCard
                      title="Active Employees"
                      value={employees?.active}
                      subtitle={`${employees?.total_employees || 0} total employees`}
                      icon={UserCog}
                      color="bg-blue-100 text-blue-600"
                    />
                    <StatCard
                      title="Paid Invoices"
                      value={invoices?.paid}
                      subtitle={`${invoices?.partially_paid || 0} partially paid`}
                      icon={CheckCircle}
                      color="bg-green-100 text-green-600"
                    />
                  </div>
                </section>

                <section className="grid gap-6 xl:grid-cols-2">
                  <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="mb-5 flex items-center justify-between">
                      <div>
                        <h2 className="font-bold text-slate-800">
                          Recent Orders
                        </h2>
                        <p className="text-xs text-slate-500">
                          Latest customer orders
                        </p>
                      </div>
                      <ShoppingCart className="text-slate-400" />
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead className="border-b text-xs text-slate-500">
                          <tr>
                            <th className="pb-3">Order</th>
                            <th className="pb-3">Customer</th>
                            <th className="pb-3">Amount</th>
                            <th className="pb-3">Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {activity?.orders?.length ? (
                            activity.orders.map((order) => (
                              <tr
                                key={order.id}
                                className="border-b border-slate-100"
                              >
                                <td className="py-3 font-medium text-slate-700">
                                  {order.order_number}
                                </td>
                                <td className="py-3 text-slate-600">
                                  {order.customer_name || "N/A"}
                                </td>
                                <td className="py-3 text-slate-600">
                                  {formatCurrency(order.total_amount)}
                                </td>
                                <td className="py-3">
                                  <StatusBadge status={order.status} />
                                </td>
                              </tr>
                            ))
                          ) : (
                            <tr>
                              <td
                                colSpan="4"
                                className="py-6 text-center text-slate-400"
                              >
                                No recent orders
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="mb-5 flex items-center justify-between">
                      <div>
                        <h2 className="font-bold text-slate-800">
                          Recent Service Jobs
                        </h2>
                        <p className="text-xs text-slate-500">
                          Latest workshop activities
                        </p>
                      </div>
                      <Wrench className="text-slate-400" />
                    </div>

                    <div className="space-y-4">
                      {activity?.service_jobs?.length ? (
                        activity.service_jobs.map((job) => (
                          <div
                            key={job.id}
                            className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3"
                          >
                            <div className="min-w-0">
                              <p className="truncate font-semibold text-slate-700">
                                {job.customer_name || "Unknown customer"}
                              </p>
                              <p className="mt-1 text-xs text-slate-500">
                                {job.plate_number || "No vehicle"} ·{" "}
                                {job.job_description || "Service job"}
                              </p>
                            </div>
                            <StatusBadge status={job.status} />
                          </div>
                        ))
                      ) : (
                        <p className="py-6 text-center text-slate-400">
                          No recent service jobs
                        </p>
                      )}
                    </div>
                  </div>
                </section>

                <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  <div className="rounded-xl bg-white p-5 shadow-sm">
                    <p className="text-sm text-slate-500">Pending Jobs</p>
                    <p className="mt-2 text-2xl font-bold text-amber-600">
                      {jobs?.pending || 0}
                    </p>
                  </div>
                  <div className="rounded-xl bg-white p-5 shadow-sm">
                    <p className="text-sm text-slate-500">Jobs In Progress</p>
                    <p className="mt-2 text-2xl font-bold text-purple-600">
                      {jobs?.in_progress || 0}
                    </p>
                  </div>
                  <div className="rounded-xl bg-white p-5 shadow-sm">
                    <p className="text-sm text-slate-500">Completed Jobs</p>
                    <p className="mt-2 text-2xl font-bold text-green-600">
                      {jobs?.completed || 0}
                    </p>
                  </div>
                  <div className="rounded-xl bg-white p-5 shadow-sm">
                    <p className="text-sm text-slate-500">Out of Stock Parts</p>
                    <p className="mt-2 text-2xl font-bold text-red-600">
                      {inventory?.out_of_stock_parts || 0}
                    </p>
                  </div>
                </section>
              </>
            ) : null}

            <footer className="flex items-center justify-center gap-2 py-3 text-xs text-slate-400">
              <Clock size={14} />
              Abe Garage Management System
            </footer>
          </div>
        </main>
      </div>
    </div>
  );
}

export default AdminDashboard;
