import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ClipboardList,
  CarFront,
  UserRound,
  Wrench,
} from "lucide-react";
import { getServiceJobById } from "../api/serviceJobs";
import { getUsers } from "../api/users";
import { useAuth } from "../context/AuthContext";

function ServiceJobDetails() {
  const { id } = useParams();
  const { user } = useAuth();

  const [job, setJob] = useState(null);
  const [mechanicName, setMechanicName] = useState("Not assigned");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadJobDetails = async () => {
      try {
        setLoading(true);
        setError("");

        const jobData = await getServiceJobById(id);
        setJob(jobData);

        if (jobData.assigned_mechanic_id) {
          if (user?.role === "admin") {
            const users = await getUsers();

            const mechanic = users.find(
              (item) =>
                item.id === jobData.assigned_mechanic_id &&
                item.role === "mechanic",
            );

            setMechanicName(
              mechanic
                ? `${mechanic.first_name} ${mechanic.last_name}`
                : `Mechanic #${jobData.assigned_mechanic_id}`,
            );
          } else {
            setMechanicName(`Mechanic #${jobData.assigned_mechanic_id}`);
          }
        }
      } catch (err) {
        setError(
          err.response?.data?.message || "Failed to load service job details.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadJobDetails();
  }, [id, user?.role]);

  const formatDate = (date) => {
    if (!date) return "Not scheduled";

    const parsedDate = new Date(date.length === 10 ? `${date}T00:00:00` : date);

    if (Number.isNaN(parsedDate.getTime())) return date;

    return parsedDate.toLocaleDateString();
  };

  const getStatusStyle = (status) => {
    const styles = {
      pending: "bg-amber-100 text-amber-700",
      in_progress: "bg-blue-100 text-blue-700",
      completed: "bg-green-100 text-green-700",
      cancelled: "bg-red-100 text-red-700",
    };

    return styles[status] || "bg-slate-100 text-slate-700";
  };

  const formatStatus = (status) => {
    if (!status) return "Unknown";

    return status
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100">
        <p className="text-sm font-medium text-slate-600">
          Loading service job details...
        </p>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="min-h-screen bg-slate-100 p-4 sm:p-8">
        <div className="mx-auto max-w-4xl rounded-xl border border-red-200 bg-white p-8">
          <p className="text-red-600">{error || "Service job not found."}</p>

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
      <div className="mx-auto max-w-4xl">
        <Link
          to="/admin/service-jobs"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-red-600"
        >
          <ArrowLeft size={18} />
          Back to Service Jobs
        </Link>

        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-slate-200 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div>
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
                <ClipboardList size={25} />
              </div>

              <h1 className="text-2xl font-bold text-slate-800">
                Service Job #{job.id}
              </h1>

              <p className="mt-2 text-sm text-slate-500">
                Complete service job information
              </p>
            </div>

            <span
              className={`w-fit rounded-full px-4 py-2 text-sm font-semibold ${getStatusStyle(job.status)}`}
            >
              {formatStatus(job.status)}
            </span>
          </div>

          <div className="space-y-8 p-6 sm:p-8">
            <section>
              <div className="mb-4 flex items-center gap-2">
                <CarFront className="text-red-600" size={21} />
                <h2 className="text-lg font-bold text-slate-800">
                  Vehicle Information
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-5 rounded-lg bg-slate-50 p-5 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-medium text-slate-500">Vehicle</p>
                  <p className="mt-1 font-semibold text-slate-800">
                    {job.make || "N/A"} {job.model || ""}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium text-slate-500">
                    Plate Number
                  </p>
                  <p className="mt-1 font-semibold text-slate-800">
                    {job.plate_number || "N/A"}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium text-slate-500">
                    Vehicle ID
                  </p>
                  <p className="mt-1 font-semibold text-slate-800">
                    {job.vehicle_id}
                  </p>
                </div>
              </div>
            </section>

            <section>
              <div className="mb-4 flex items-center gap-2">
                <UserRound className="text-red-600" size={21} />
                <h2 className="text-lg font-bold text-slate-800">
                  Customer Information
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-5 rounded-lg bg-slate-50 p-5 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-medium text-slate-500">
                    Customer Name
                  </p>
                  <p className="mt-1 font-semibold text-slate-800">
                    {job.customer_first_name || ""}{" "}
                    {job.customer_last_name || ""}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium text-slate-500">
                    Phone Number
                  </p>
                  <p className="mt-1 font-semibold text-slate-800">
                    {job.customer_phone || "N/A"}
                  </p>
                </div>
              </div>
            </section>

            <section>
              <div className="mb-4 flex items-center gap-2">
                <Wrench className="text-red-600" size={21} />
                <h2 className="text-lg font-bold text-slate-800">
                  Service Information
                </h2>
              </div>

              <div className="space-y-5 rounded-lg bg-slate-50 p-5">
                <div>
                  <p className="text-xs font-medium text-slate-500">
                    Job Description
                  </p>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-800">
                    {job.job_description}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-5 border-t border-slate-200 pt-5 sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-medium text-slate-500">
                      Assigned Mechanic
                    </p>
                    <p className="mt-1 font-semibold text-slate-800">
                      {mechanicName}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-slate-500">
                      Start Date
                    </p>
                    <p className="mt-1 font-semibold text-slate-800">
                      {formatDate(job.start_date)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-slate-500">
                      Completion Date
                    </p>
                    <p className="mt-1 font-semibold text-slate-800">
                      {formatDate(job.completion_date)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-slate-500">
                      Created Date
                    </p>
                    <p className="mt-1 font-semibold text-slate-800">
                      {formatDate(job.created_at)}
                    </p>
                  </div>
                </div>
              </div>
            </section>
          </div>

          <div className="border-t border-slate-200 px-6 py-5 sm:px-8">
            <Link
              to="/admin/service-jobs"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <ArrowLeft size={17} />
              Back to Service Jobs
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ServiceJobDetails;
