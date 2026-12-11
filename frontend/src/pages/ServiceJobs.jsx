import { useCallback, useEffect, useState } from "react";
import {
  Wrench,
  Search,
  Plus,
  RefreshCw,
  Eye,
  Pencil,
  Trash2,
  Package,
  ArrowLeft,
  UserRound,
  CarFront,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { getServiceJobs, deleteServiceJob } from "../api/serviceJobs";
import { getUsers } from "../api/users";
import { useAuth } from "../context/AuthContext";

function ServiceJobs() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [serviceJobs, setServiceJobs] = useState([]);
  const [mechanics, setMechanics] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const isAdmin = user?.role === "admin";

  const dashboardPath =
    user?.role === "receptionist" ? "/receptionist" : "/admin";

  const isMechanic = user?.role === "mechanic";

  const loadServiceJobs = useCallback(
    async (page = 1) => {
      try {
        setLoading(true);
        setError("");

        const data = await getServiceJobs({
          page: String(page),
          limit: "10",
          ...(status ? { status } : {}),
          ...(search.trim() ? { search: search.trim() } : {}),
        });

        setServiceJobs(data.serviceJobs || []);
        setPagination(data.pagination);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load service jobs.");
      } finally {
        setLoading(false);
      }
    },
    [status, search],
  );

  useEffect(() => {
    let cancelled = false;

    const initializePage = async () => {
      if (isAdmin) {
        try {
          const users = await getUsers();

          if (!cancelled) {
            setMechanics(
              users.filter(
                (item) => item.role === "mechanic" && Boolean(item.is_active),
              ),
            );
          }
        } catch (err) {
          if (!cancelled) {
            console.error("Failed to load mechanics:", err);
          }
        }
      }

      if (!cancelled) {
        await loadServiceJobs(1);
      }
    };

    initializePage();

    return () => {
      cancelled = true;
    };
  }, [isAdmin, loadServiceJobs]);

  const handleDelete = async (job) => {
    setMessage("");
    setError("");

    const confirmed = window.confirm(
      `Are you sure you want to delete Service Job #${job.id}?`,
    );

    if (!confirmed) return;

    try {
      await deleteServiceJob(job.id);
      setMessage("Service job deleted successfully.");
      await loadServiceJobs(pagination.page);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete service job.");
    }
  };

  const getMechanicName = (mechanicId) => {
    if (!mechanicId) return "Unassigned";

    const mechanic = mechanics.find(
      (item) => Number(item.id) === Number(mechanicId),
    );

    return mechanic
      ? `${mechanic.first_name} ${mechanic.last_name}`
      : `Mechanic #${mechanicId}`;
  };

  const getStatusStyle = (jobStatus) => {
    const styles = {
      pending: "bg-amber-50 text-amber-700",
      in_progress: "bg-blue-50 text-blue-700",
      completed: "bg-green-50 text-green-700",
      cancelled: "bg-red-50 text-red-700",
    };

    return styles[jobStatus] || "bg-slate-100 text-slate-600";
  };

  const formatStatus = (jobStatus) => {
    return jobStatus.replace("_", " ");
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="bg-slate-900 px-6 py-5 text-white">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <Link
              to={dashboardPath}
              className="mb-3 inline-flex items-center gap-2 text-sm text-slate-300 hover:text-white"
            >
              <ArrowLeft size={16} />
              Back to Dashboard
            </Link>

            <h1 className="flex items-center gap-3 text-2xl font-bold">
              <Wrench size={27} />
              Service Job Management
            </h1>

            <p className="mt-1 text-sm text-slate-300">
              Manage vehicle repairs and maintenance jobs
            </p>
          </div>

          {(isAdmin || user?.role === "receptionist") && (
            <Link
              to="/admin/service-jobs/new"
              className="flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-3 text-sm font-semibold text-white hover:bg-red-700"
            >
              <Plus size={18} />
              Create Service Job
            </Link>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Total Service Jobs</p>
                <h2 className="mt-2 text-3xl font-bold text-slate-800">
                  {pagination.total}
                </h2>
              </div>
              <div className="rounded-xl bg-red-50 p-3 text-red-600">
                <Wrench size={25} />
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Current Page Jobs</p>
                <h2 className="mt-2 text-3xl font-bold text-slate-800">
                  {serviceJobs.length}
                </h2>
              </div>
              <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                <CarFront size={25} />
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Available Mechanics</p>
                <h2 className="mt-2 text-3xl font-bold text-slate-800">
                  {isAdmin ? mechanics.length : "—"}
                </h2>
              </div>
              <div className="rounded-xl bg-green-50 p-3 text-green-600">
                <UserRound size={25} />
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-xl bg-white p-5 shadow-sm">
          <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <h2 className="text-lg font-bold text-slate-800">
                All Service Jobs
              </h2>
              <p className="text-sm text-slate-500">
                View and manage garage service jobs
              </p>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="flex items-center rounded-lg border border-slate-300 px-3">
                <Search size={18} className="text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search plate or customer..."
                  className="w-full min-w-0 px-3 py-2 text-sm outline-none sm:w-64"
                />
              </div>

              <select
                value={status}
                onChange={(event) => setStatus(event.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-600 outline-none"
              >
                <option value="">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>

              <button
                onClick={() => {
                  setMessage("");
                  loadServiceJobs(pagination.page);
                }}
                disabled={loading}
                className="rounded-lg border border-slate-300 p-3 text-slate-600 hover:bg-slate-100 disabled:opacity-50"
                title="Refresh service jobs"
              >
                <RefreshCw size={18} />
              </button>
            </div>
          </div>

          {message && (
            <div className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">
              {message}
            </div>
          )}

          {error && (
            <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {loading ? (
            <div className="py-12 text-center text-slate-500">
              Loading service jobs...
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1100px] text-left">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-sm text-slate-500">
                      <th className="px-4 py-4">Job</th>
                      <th className="px-4 py-4">Vehicle</th>
                      <th className="px-4 py-4">Customer</th>
                      <th className="px-4 py-4">Mechanic</th>
                      <th className="px-4 py-4">Start Date</th>
                      <th className="px-4 py-4">Status</th>
                      <th className="px-4 py-4 text-center">Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {serviceJobs.map((job) => (
                      <tr
                        key={job.id}
                        className="border-b border-slate-100 hover:bg-slate-50"
                      >
                        <td className="px-4 py-4">
                          <p className="font-semibold text-slate-800">
                            Job #{job.id}
                          </p>
                          <p
                            className="mt-1 max-w-48 truncate text-xs text-slate-500"
                            title={job.job_description}
                          >
                            {job.job_description}
                          </p>
                        </td>

                        <td className="px-4 py-4">
                          <p className="font-semibold text-slate-800">
                            {job.make} {job.model}
                          </p>
                          <p className="text-xs text-slate-500">
                            {job.plate_number}
                          </p>
                        </td>

                        <td className="px-4 py-4">
                          <div className="flex items-center gap-2 text-sm text-slate-600">
                            <UserRound size={16} />
                            {job.customer_first_name} {job.customer_last_name}
                          </div>
                          <p className="mt-1 pl-6 text-xs text-slate-500">
                            {job.customer_phone}
                          </p>
                        </td>

                        <td className="px-4 py-4 text-sm text-slate-600">
                          {getMechanicName(job.assigned_mechanic_id)}
                        </td>

                        <td className="px-4 py-4 text-sm text-slate-600">
                          {job.start_date
                            ? new Date(job.start_date).toLocaleDateString()
                            : "Not scheduled"}
                        </td>

                        <td className="px-4 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(job.status)}`}
                          >
                            {formatStatus(job.status)}
                          </span>
                        </td>

                        <td className="px-4 py-4">
                          <div className="flex justify-center gap-2">
                            <button
                              onClick={() =>
                                navigate(`/admin/service-jobs/${job.id}/parts`)
                              }
                              title="Manage service job parts"
                              className="rounded-lg bg-purple-50 p-2 text-purple-600 hover:bg-purple-100"
                            >
                              <Package size={17} />
                            </button>
                            <button
                              onClick={() =>
                                navigate(`/admin/service-jobs/${job.id}`)
                              }
                              title="View service job"
                              className="rounded-lg bg-blue-50 p-2 text-blue-600 hover:bg-blue-100"
                            >
                              <Eye size={17} />
                            </button>

                            {(isAdmin || isMechanic) && (
                              <button
                                onClick={() =>
                                  navigate(`/admin/service-jobs/${job.id}/edit`)
                                }
                                title="Update service job"
                                className="rounded-lg bg-amber-50 p-2 text-amber-600 hover:bg-amber-100"
                              >
                                <Pencil size={17} />
                              </button>
                            )}

                            {isAdmin && (
                              <button
                                onClick={() => handleDelete(job)}
                                title="Delete service job"
                                className="rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-100"
                              >
                                <Trash2 size={17} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {serviceJobs.length === 0 && (
                  <div className="py-12 text-center text-slate-500">
                    No service jobs found.
                  </div>
                )}
              </div>

              <div className="mt-6 flex flex-col items-center justify-between gap-4 border-t border-slate-100 pt-5 sm:flex-row">
                <p className="text-sm text-slate-500">
                  Total records: {pagination.total} | Page {pagination.page} of{" "}
                  {Math.max(pagination.totalPages, 1)}
                </p>

                <div className="flex gap-2">
                  <button
                    onClick={() => loadServiceJobs(pagination.page - 1)}
                    disabled={!pagination.hasPreviousPage || loading}
                    className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Previous
                  </button>

                  <button
                    onClick={() => loadServiceJobs(pagination.page + 1)}
                    disabled={!pagination.hasNextPage || loading}
                    className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

export default ServiceJobs;
