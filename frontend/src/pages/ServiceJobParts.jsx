import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Package,
  Plus,
  RotateCcw,
  RefreshCw,
  Wrench,
} from "lucide-react";

import { getServiceJobById } from "../api/serviceJobs";
import {
  getPartsUsedOnServiceJob,
  getAvailableInventoryForServiceJob,
  issuePartsToServiceJob,
  returnPartsFromServiceJob,
} from "../api/jobParts";
import { useAuth } from "../context/AuthContext";

function ServiceJobParts() {
  const { id } = useParams();
  const { user } = useAuth();

  const [job, setJob] = useState(null);
  const [parts, setParts] = useState([]);
  const [inventory, setInventory] = useState([]);

  const [selectedInventory, setSelectedInventory] = useState("");
  const [issueQuantity, setIssueQuantity] = useState("");
  const [returnQuantities, setReturnQuantities] = useState({});

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [returningId, setReturningId] = useState(null);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const canReturnParts =
    user?.role === "admin" || user?.role === "receptionist";

  const canIssueParts = job && !["completed", "cancelled"].includes(job.status);

  const loadPageData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [jobData, partsData, inventoryData] = await Promise.all([
        getServiceJobById(id),
        getPartsUsedOnServiceJob(id),
        getAvailableInventoryForServiceJob(id),
      ]);

      setJob(jobData);
      setParts(partsData.parts || []);
      setInventory(inventoryData.inventory || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load service job parts.",
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

useEffect(() => {
  let isMounted = true;

  const fetchPageData = async () => {
    if (!isMounted) return;
    await loadPageData();
  };

  fetchPageData();

  return () => {
    isMounted = false;
  };
}, [loadPageData]);


  const handleIssueParts = async (event) => {
    event.preventDefault();

    setError("");
    setMessage("");

    const quantity = Number(issueQuantity);

    if (!selectedInventory) {
      setError("Please select an inventory part.");
      return;
    }

    if (!Number.isSafeInteger(quantity) || quantity <= 0) {
      setError("Please enter a valid positive quantity.");
      return;
    }

    const selectedPart = inventory.find(
      (item) => item.id === Number(selectedInventory),
    );

    if (!selectedPart) {
      setError("Selected inventory item was not found.");
      return;
    }

    if (quantity > Number(selectedPart.quantity)) {
      setError(`Only ${selectedPart.quantity} units are available.`);
      return;
    }

    try {
      setSubmitting(true);

      await issuePartsToServiceJob({
        service_job_id: Number(id),
        inventory_id: Number(selectedInventory),
        quantity,
      });

      setMessage("Parts issued successfully.");
      setSelectedInventory("");
      setIssueQuantity("");

      await loadPageData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to issue parts.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleReturnParts = async (part) => {
    setError("");
    setMessage("");

    const quantity = Number(returnQuantities[part.id]);

    if (!Number.isSafeInteger(quantity) || quantity <= 0) {
      setError("Enter a valid return quantity.");
      return;
    }

    if (quantity > Number(part.remaining_issued_quantity)) {
      setError(
        `You can return at most ${part.remaining_issued_quantity} units.`,
      );
      return;
    }

    try {
      setReturningId(part.id);

      await returnPartsFromServiceJob(part.id, { quantity });

      setMessage(`${part.part_name} returned successfully.`);

      setReturnQuantities((previous) => ({
        ...previous,
        [part.id]: "",
      }));

      await loadPageData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to return parts.");
    } finally {
      setReturningId(null);
    }
  };

  const formatDate = (date) => {
    if (!date) return "N/A";

    const parsedDate = new Date(date);

    return Number.isNaN(parsedDate.getTime())
      ? date
      : parsedDate.toLocaleDateString();
  };

  const formatStatus = (status) => {
    if (!status) return "Unknown";

    return status
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  const totalIssued = parts.reduce(
    (total, part) => total + Number(part.quantity),
    0,
  );

  const totalReturned = parts.reduce(
    (total, part) => total + Number(part.returned_quantity),
    0,
  );

  const totalOutstanding = parts.reduce(
    (total, part) => total + Number(part.remaining_issued_quantity),
    0,
  );

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100">
        <p className="text-sm font-medium text-slate-600">
          Loading service job parts...
        </p>
      </div>
    );
  }

  if (error && !job) {
    return (
      <div className="min-h-screen bg-slate-100 p-4 sm:p-8">
        <div className="mx-auto max-w-5xl rounded-xl border border-red-200 bg-white p-8">
          <p className="text-red-600">{error}</p>

          <Link
            to="/admin/service-jobs"
            className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-red-600"
          >
            <ArrowLeft size={18} />
            Back to Service Jobs
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 p-4 sm:p-8">
      <div className="mx-auto max-w-6xl">
        <Link
          to={`/admin/service-jobs/${id}`}
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-red-600"
        >
          <ArrowLeft size={18} />
          Back to Service Job
        </Link>

        <div className="mb-6 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-slate-200 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div>
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
                <Package size={25} />
              </div>

              <h1 className="text-2xl font-bold text-slate-800">
                Parts for Service Job #{job.id}
              </h1>

              <p className="mt-2 text-sm text-slate-500">
                Manage inventory parts issued to this service job.
              </p>
            </div>

            <span className="w-fit rounded-full bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700">
              {formatStatus(job.status)}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 p-6 sm:grid-cols-3">
            <div className="rounded-lg bg-slate-50 p-4">
              <p className="text-sm text-slate-500">Total Issued</p>
              <p className="mt-2 text-2xl font-bold text-slate-800">
                {totalIssued}
              </p>
            </div>

            <div className="rounded-lg bg-slate-50 p-4">
              <p className="text-sm text-slate-500">Total Returned</p>
              <p className="mt-2 text-2xl font-bold text-green-600">
                {totalReturned}
              </p>
            </div>

            <div className="rounded-lg bg-slate-50 p-4">
              <p className="text-sm text-slate-500">Outstanding Parts</p>
              <p className="mt-2 text-2xl font-bold text-red-600">
                {totalOutstanding}
              </p>
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {message && (
          <div className="mb-5 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            {message}
          </div>
        )}

        {canIssueParts && (
          <div className="mb-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center gap-2">
              <Plus className="text-red-600" size={21} />
              <h2 className="text-lg font-bold text-slate-800">
                Issue Inventory Parts
              </h2>
            </div>

            <form
              onSubmit={handleIssueParts}
              className="grid grid-cols-1 items-end gap-4 sm:grid-cols-3"
            >
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Inventory Part
                </label>

                <select
                  value={selectedInventory}
                  onChange={(event) => setSelectedInventory(event.target.value)}
                  required
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-red-500"
                >
                  <option value="">Select a part</option>

                  {inventory.map((item) => (
                    <option
                      key={item.id}
                      value={item.id}
                      disabled={Number(item.quantity) <= 0}
                    >
                      {item.part_name} ({item.part_number}) - Stock:{" "}
                      {item.quantity}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Quantity
                </label>

                <input
                  type="number"
                  min="1"
                  step="1"
                  value={issueQuantity}
                  onChange={(event) => setIssueQuantity(event.target.value)}
                  required
                  placeholder="Enter quantity"
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-red-500"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-5 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Plus size={17} />
                {submitting ? "Issuing..." : "Issue Parts"}
              </button>
            </form>
          </div>
        )}

        {!canIssueParts && (
          <div className="mb-6 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
            Parts cannot be issued to a completed or cancelled service job.
          </div>
        )}

        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-3 border-b border-slate-200 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <Wrench className="text-red-600" size={21} />
              <h2 className="text-lg font-bold text-slate-800">Issued Parts</h2>
            </div>

            <button
              type="button"
              onClick={loadPageData}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <RefreshCw size={16} />
              Refresh
            </button>
          </div>

          {parts.length === 0 ? (
            <div className="p-10 text-center">
              <Package size={40} className="mx-auto text-slate-300" />

              <p className="mt-4 font-semibold text-slate-700">
                No parts issued yet
              </p>

              <p className="mt-2 text-sm text-slate-500">
                Parts issued to this service job will appear here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-4">Part Name</th>
                    <th className="px-5 py-4">Part Number</th>
                    <th className="px-5 py-4">Issued</th>
                    <th className="px-5 py-4">Returned</th>
                    <th className="px-5 py-4">Outstanding</th>
                    <th className="px-5 py-4">Unit Price</th>
                    <th className="px-5 py-4">Issue Date</th>
                    {canReturnParts && (
                      <th className="px-5 py-4">Return Parts</th>
                    )}
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {parts.map((part) => (
                    <tr key={part.id} className="hover:bg-slate-50">
                      <td className="px-5 py-4 font-semibold text-slate-800">
                        {part.part_name}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {part.part_number}
                      </td>

                      <td className="px-5 py-4 text-slate-700">
                        {part.quantity}
                      </td>

                      <td className="px-5 py-4 text-green-700">
                        {part.returned_quantity}
                      </td>

                      <td className="px-5 py-4 font-semibold text-red-600">
                        {part.remaining_issued_quantity}
                      </td>

                      <td className="px-5 py-4 text-slate-700">
                        {Number(part.unit_price).toLocaleString()}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {formatDate(part.created_at)}
                      </td>

                      {canReturnParts && (
                        <td className="px-5 py-4">
                          {Number(part.remaining_issued_quantity) > 0 ? (
                            <div className="flex items-center gap-2">
                              <input
                                type="number"
                                min="1"
                                max={part.remaining_issued_quantity}
                                step="1"
                                value={returnQuantities[part.id] || ""}
                                onChange={(event) =>
                                  setReturnQuantities((previous) => ({
                                    ...previous,
                                    [part.id]: event.target.value,
                                  }))
                                }
                                placeholder="Qty"
                                className="w-20 rounded-lg border border-slate-300 px-2 py-2 outline-none focus:border-red-500"
                              />

                              <button
                                type="button"
                                onClick={() => handleReturnParts(part)}
                                disabled={returningId === part.id}
                                className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-700 disabled:opacity-60"
                              >
                                <RotateCcw size={14} />
                                {returningId === part.id
                                  ? "Returning..."
                                  : "Return"}
                              </button>
                            </div>
                          ) : (
                            <span className="text-xs font-semibold text-green-700">
                              Fully returned
                            </span>
                          )}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="mt-6">
          <Link
            to={`/admin/service-jobs/${id}`}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft size={17} />
            Back to Job Details
          </Link>
        </div>
      </div>
    </div>
  );
}

export default ServiceJobParts;
