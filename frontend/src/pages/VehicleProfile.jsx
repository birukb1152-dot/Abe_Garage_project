import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CarFront, UserRound } from "lucide-react";
import { getVehicleById } from "../api/vehicles";

function VehicleProfile() {
  const { id } = useParams();

  const [vehicle, setVehicle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadVehicle = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getVehicleById(id);
        setVehicle(data);
      } catch (err) {
        setError(
          err.response?.data?.message || "Failed to load vehicle information.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadVehicle();
  }, [id]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100">
        <p className="text-slate-600">Loading vehicle information...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-100 p-6">
        <div className="mx-auto max-w-4xl rounded-xl bg-white p-8 shadow-sm">
          <p className="mb-5 text-red-600">{error}</p>
          <Link
            to="/admin/vehicles"
            className="font-semibold text-red-600 hover:text-red-700"
          >
            Back to Vehicles
          </Link>
        </div>
      </div>
    );
  }

  if (!vehicle) return null;

  const details = [
    ["Plate Number", vehicle.plate_number],
    ["Manufacturing Year", vehicle.year || "Not provided"],
    ["Make", vehicle.make],
    ["Model", vehicle.model],
    ["Vehicle Type", vehicle.type],
    [
      "Mileage",
      vehicle.mileage != null ? `${vehicle.mileage} km` : "Not provided",
    ],
    ["Color", vehicle.color || "Not provided"],
    ["Vehicle Tag", vehicle.tag || "Not provided"],
    ["Serial Number", vehicle.serial || "Not provided"],
  ];

  return (
    <div className="min-h-screen bg-slate-100 p-4 sm:p-8">
      <div className="mx-auto max-w-4xl">
        <Link
          to="/admin/vehicles"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-red-600"
        >
          <ArrowLeft size={18} />
          Back to Vehicles
        </Link>

        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 p-6 sm:p-8">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <CarFront size={30} />
            </div>

            <h1 className="text-2xl font-bold text-slate-800">
              {vehicle.make} {vehicle.model}
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Vehicle #{vehicle.id} · {vehicle.plate_number}
            </p>
          </div>

          <div className="p-6 sm:p-8">
            <h2 className="mb-5 text-lg font-bold text-slate-800">
              Vehicle Information
            </h2>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {details.map(([label, value]) => (
                <div
                  key={label}
                  className="rounded-lg border border-slate-200 p-4"
                >
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    {label}
                  </p>
                  <p className="mt-2 font-semibold text-slate-800">{value}</p>
                </div>
              ))}
            </div>

            <div className="mt-8 border-t border-slate-200 pt-6">
              <div className="mb-4 flex items-center gap-2">
                <UserRound size={20} className="text-red-600" />
                <h2 className="text-lg font-bold text-slate-800">
                  Customer Information
                </h2>
              </div>

              <div className="rounded-lg border border-slate-200 p-4">
                <p className="font-semibold text-slate-800">
                  {vehicle.customer_first_name} {vehicle.customer_last_name}
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  {vehicle.customer_phone}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default VehicleProfile;
