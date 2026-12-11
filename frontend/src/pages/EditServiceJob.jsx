import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Wrench } from "lucide-react";
import { getServiceJobById, updateServiceJob } from "../api/serviceJobs";
import { getVehicles } from "../api/vehicles";
import { getUsers } from "../api/users";
import { useAuth } from "../context/AuthContext";

function EditServiceJob() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const isAdmin = user?.role === "admin";
  const isMechanic = user?.role === "mechanic";

  const [vehicles, setVehicles] = useState([]);
  const [mechanics, setMechanics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    vehicle_id: "",
    job_description: "",
    status: "pending",
    start_date: "",
    assigned_mechanic_id: "",
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError("");

        const job = await getServiceJobById(id);

        setFormData({
          vehicle_id: job.vehicle_id || "",
          job_description: job.job_description || "",
          status: job.status || "pending",
          start_date: job.start_date ? String(job.start_date).slice(0, 10) : "",
          assigned_mechanic_id: job.assigned_mechanic_id || "",
        });

        if (isAdmin) {
          const [vehicleData, userData] = await Promise.all([
            getVehicles(),
            getUsers(),
          ]);

          setVehicles(vehicleData);

          setMechanics(
            userData.filter(
              (item) => item.role === "mechanic" && Boolean(item.is_active),
            ),
          );
        }
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Failed to load service job information.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [id, isAdmin]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (isAdmin) {
      if (!formData.vehicle_id) {
        setError("Please select a vehicle.");
        return;
      }

      if (!formData.job_description.trim()) {
        setError("Job description is required.");
        return;
      }

      if (formData.job_description.trim().length > 5000) {
        setError("Job description cannot exceed 5000 characters.");
        return;
      }
    }

    try {
      setSaving(true);

      let updateData;

      if (isAdmin) {
        updateData = {
          vehicle_id: Number(formData.vehicle_id),
          job_description: formData.job_description.trim(),
          status: formData.status,
          start_date: formData.start_date || null,
          assigned_mechanic_id: formData.assigned_mechanic_id
            ? Number(formData.assigned_mechanic_id)
            : null,
        };
      } else if (isMechanic) {
        updateData = {
          status: formData.status,
        };
      } else {
        setError("You are not authorized to edit service jobs.");
        return;
      }

      await updateServiceJob(id, updateData);

      navigate(`/admin/service-jobs/${id}`);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to update service job. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100">
        <p className="text-sm font-medium text-slate-600">
          Loading service job information...
        </p>
      </div>
    );
  }

  if (!isAdmin && !isMechanic) {
    return (
      <div className="min-h-screen bg-slate-100 p-8">
        <div className="mx-auto max-w-3xl rounded-xl bg-white p-8">
          <p className="text-red-600">
            You are not authorized to edit service jobs.
          </p>
          <Link
            to="/admin/service-jobs"
            className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-600"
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
      <div className="mx-auto max-w-4xl">
        <Link
          to={`/admin/service-jobs/${id}`}
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-red-600"
        >
          <ArrowLeft size={18} />
          Back to Service Job Details
        </Link>

        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 p-6 sm:p-8">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <Wrench size={25} />
            </div>

            <h1 className="text-2xl font-bold text-slate-800">
              Edit Service Job #{id}
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              {isAdmin
                ? "Update vehicle, service information, and mechanic assignment."
                : "Update the status of your assigned service job."}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6 p-6 sm:p-8">
            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {error}
              </div>
            )}

            {isAdmin && (
              <>
                <div>
                  <h2 className="mb-4 text-lg font-bold text-slate-800">
                    Vehicle Information
                  </h2>

                  <label
                    htmlFor="vehicle_id"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Select Vehicle *
                  </label>

                  <select
                    id="vehicle_id"
                    name="vehicle_id"
                    value={formData.vehicle_id}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
                  >
                    <option value="">Select a vehicle</option>

                    {vehicles.map((vehicle) => (
                      <option key={vehicle.id} value={vehicle.id}>
                        {vehicle.make} {vehicle.model} - {vehicle.plate_number}
                        {" | "}
                        {vehicle.customer_first_name}{" "}
                        {vehicle.customer_last_name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="border-t border-slate-200 pt-6">
                  <h2 className="mb-4 text-lg font-bold text-slate-800">
                    Service Information
                  </h2>

                  <div className="space-y-5">
                    <div>
                      <label
                        htmlFor="job_description"
                        className="mb-2 block text-sm font-semibold text-slate-700"
                      >
                        Job Description *
                      </label>

                      <textarea
                        id="job_description"
                        name="job_description"
                        value={formData.job_description}
                        onChange={handleChange}
                        maxLength={5000}
                        rows={5}
                        required
                        className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
                      />

                      <p className="mt-1 text-right text-xs text-slate-400">
                        {formData.job_description.length}/5000 characters
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="start_date"
                          className="mb-2 block text-sm font-semibold text-slate-700"
                        >
                          Start Date
                        </label>

                        <input
                          id="start_date"
                          name="start_date"
                          type="date"
                          value={formData.start_date}
                          onChange={handleChange}
                          className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="assigned_mechanic_id"
                          className="mb-2 block text-sm font-semibold text-slate-700"
                        >
                          Assign Mechanic
                        </label>

                        <select
                          id="assigned_mechanic_id"
                          name="assigned_mechanic_id"
                          value={formData.assigned_mechanic_id}
                          onChange={handleChange}
                          className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
                        >
                          <option value="">Unassigned</option>

                          {mechanics.map((mechanic) => (
                            <option key={mechanic.id} value={mechanic.id}>
                              {mechanic.first_name} {mechanic.last_name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}

            <div className="border-t border-slate-200 pt-6">
              <h2 className="mb-4 text-lg font-bold text-slate-800">
                Job Status
              </h2>

              <label
                htmlFor="status"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Current Status *
              </label>

              <select
                id="status"
                name="status"
                value={formData.status}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
              >
                <option value="pending">Pending</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-6 sm:flex-row sm:justify-end">
              <Link
                to={`/admin/service-jobs/${id}`}
                className="rounded-lg border border-slate-300 px-5 py-3 text-center text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </Link>

              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-red-600 px-5 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default EditServiceJob;
