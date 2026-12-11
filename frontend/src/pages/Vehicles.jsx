import { useEffect, useState } from "react";
import {
  CarFront,
  Search,
  Plus,
  RefreshCw,
  Eye,
  Pencil,
  Trash2,
  ArrowLeft,
  UserRound,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { getVehicles, deleteVehicle } from "../api/vehicles";
import { useAuth } from "../context/AuthContext";

function Vehicles() {
  const navigate = useNavigate();

  const { user } = useAuth();

  const dashboardPath =
    user?.role === "receptionist" ? "/receptionist" : "/admin";

  const [vehicles, setVehicles] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadVehicles = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await getVehicles();
      setVehicles(data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load vehicles.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVehicles();
  }, []);

  const handleDelete = async (vehicle) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete vehicle ${vehicle.plate_number}?`,
    );

    if (!confirmed) return;

    try {
      await deleteVehicle(vehicle.id);
      setMessage("Vehicle deleted successfully.");
      await loadVehicles();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete vehicle.");
    }
  };

  const filteredVehicles = vehicles.filter((vehicle) => {
    const customerName =
      `${vehicle.customer_first_name} ${vehicle.customer_last_name}`.toLowerCase();

    const searchTerm = search.toLowerCase();

    return (
      vehicle.plate_number.toLowerCase().includes(searchTerm) ||
      vehicle.make.toLowerCase().includes(searchTerm) ||
      vehicle.model.toLowerCase().includes(searchTerm) ||
      vehicle.type.toLowerCase().includes(searchTerm) ||
      customerName.includes(searchTerm)
    );
  });

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="bg-slate-900 px-6 py-5 text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div>
            <Link
              to={dashboardPath}
              className="mb-3 inline-flex items-center gap-2 text-sm text-slate-300 hover:text-white"
            >
              <ArrowLeft size={16} />
              Back to Dashboard
            </Link>

            <h1 className="flex items-center gap-3 text-2xl font-bold">
              <CarFront size={27} />
              Vehicle Management
            </h1>

            <p className="mt-1 text-sm text-slate-300">
              Manage customer vehicles registered at your garage
            </p>
          </div>

          <Link
            to="/admin/vehicles/new"
            className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-3 text-sm font-semibold text-white hover:bg-red-700"
          >
            <Plus size={18} />
            Add Vehicle
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-xl bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Total Vehicles</p>
                <h2 className="mt-2 text-3xl font-bold text-slate-800">
                  {vehicles.length}
                </h2>
              </div>
              <div className="rounded-xl bg-red-50 p-3 text-red-600">
                <CarFront size={25} />
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Search Results</p>
                <h2 className="mt-2 text-3xl font-bold text-slate-800">
                  {filteredVehicles.length}
                </h2>
              </div>
              <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                <Search size={25} />
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-xl bg-white p-5 shadow-sm">
          <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-bold text-slate-800">All Vehicles</h2>
              <p className="text-sm text-slate-500">
                View and manage registered vehicles
              </p>
            </div>

            <div className="flex gap-2">
              <div className="flex items-center rounded-lg border border-slate-300 px-3">
                <Search size={18} className="text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search plate, make, model or customer..."
                  className="w-full min-w-0 px-3 py-2 text-sm outline-none sm:w-72"
                />
              </div>

              <button
                onClick={loadVehicles}
                disabled={loading}
                className="rounded-lg border border-slate-300 p-3 text-slate-600 hover:bg-slate-100 disabled:opacity-50"
                title="Refresh vehicles"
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
              Loading vehicles...
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-sm text-slate-500">
                    <th className="px-4 py-4">Vehicle</th>
                    <th className="px-4 py-4">Plate Number</th>
                    <th className="px-4 py-4">Customer</th>
                    <th className="px-4 py-4">Year</th>
                    <th className="px-4 py-4">Type</th>
                    <th className="px-4 py-4 text-center">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredVehicles.map((vehicle) => (
                    <tr
                      key={vehicle.id}
                      className="border-b border-slate-100 hover:bg-slate-50"
                    >
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-50 text-red-600">
                            <CarFront size={20} />
                          </div>
                          <div>
                            <p className="font-semibold text-slate-800">
                              {vehicle.make} {vehicle.model}
                            </p>
                            <p className="text-xs text-slate-500">
                              Vehicle #{vehicle.id}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-4 text-sm font-semibold text-slate-700">
                        {vehicle.plate_number}
                      </td>

                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2 text-sm text-slate-600">
                          <UserRound size={16} />
                          {vehicle.customer_first_name}{" "}
                          {vehicle.customer_last_name}
                        </div>
                      </td>

                      <td className="px-4 py-4 text-sm text-slate-600">
                        {vehicle.year || "N/A"}
                      </td>

                      <td className="px-4 py-4 text-sm text-slate-600">
                        {vehicle.type}
                      </td>

                      <td className="px-4 py-4">
                        <div className="flex justify-center gap-2">
                          <button
                            onClick={() =>
                              navigate(`/admin/vehicles/${vehicle.id}`)
                            }
                            title="View vehicle"
                            className="rounded-lg bg-blue-50 p-2 text-blue-600 hover:bg-blue-100"
                          >
                            <Eye size={17} />
                          </button>

                          <button
                            onClick={() =>
                              navigate(`/admin/vehicles/${vehicle.id}/edit`)
                            }
                            title="Edit vehicle"
                            className="rounded-lg bg-amber-50 p-2 text-amber-600 hover:bg-amber-100"
                          >
                            <Pencil size={17} />
                          </button>

                          {user?.role === "admin" && (
                            <button
                              onClick={() => handleDelete(vehicle)}
                              title="Delete vehicle"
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

              {filteredVehicles.length === 0 && (
                <div className="py-12 text-center text-slate-500">
                  No vehicles found.
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default Vehicles;
