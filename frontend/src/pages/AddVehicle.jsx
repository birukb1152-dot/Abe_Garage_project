import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, CarFront } from "lucide-react";
import { createVehicle } from "../api/vehicles";
import { getCustomers } from "../api/customers";

function AddVehicle() {
  const navigate = useNavigate();

  const [customers, setCustomers] = useState([]);
  const [loadingCustomers, setLoadingCustomers] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    customer_id: "",
    plate_number: "",
    year: "",
    make: "",
    model: "",
    type: "",
    mileage: "",
    tag: "",
    serial: "",
    color: "",
  });

  useEffect(() => {
    const loadCustomers = async () => {
      try {
        const data = await getCustomers();
        setCustomers(data);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load customers.");
      } finally {
        setLoadingCustomers(false);
      }
    };

    loadCustomers();
  }, []);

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

    const year = formData.year.trim() === "" ? null : Number(formData.year);

    const mileage =
      formData.mileage.trim() === "" ? null : Number(formData.mileage);

    if (
      year !== null &&
      (!Number.isSafeInteger(year) || year < 1886 || year > 2100)
    ) {
      setError("Enter a valid vehicle year between 1886 and 2100.");
      return;
    }

    if (mileage !== null && (!Number.isSafeInteger(mileage) || mileage < 0)) {
      setError("Mileage must be a non-negative whole number.");
      return;
    }

    const vehicleData = {
      customer_id: Number(formData.customer_id),
      plate_number: formData.plate_number.trim(),
      year,
      make: formData.make.trim(),
      model: formData.model.trim(),
      type: formData.type.trim(),
      mileage,
      tag: formData.tag.trim() || null,
      serial: formData.serial.trim() || null,
      color: formData.color.trim() || null,
    };

    try {
      setSaving(true);

      await createVehicle(vehicleData);

      navigate("/admin/vehicles");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to register vehicle. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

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
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <CarFront size={25} />
            </div>

            <h1 className="text-2xl font-bold text-slate-800">
              Register New Vehicle
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Enter the vehicle information below to register it in the garage.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6 p-6 sm:p-8">
            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <div>
              <h2 className="mb-4 text-lg font-bold text-slate-800">
                Customer Information
              </h2>

              <label
                htmlFor="customer_id"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Select Customer *
              </label>

              <select
                id="customer_id"
                name="customer_id"
                value={formData.customer_id}
                onChange={handleChange}
                required
                disabled={loadingCustomers || customers.length === 0}
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100 disabled:bg-slate-100"
              >
                <option value="">
                  {loadingCustomers
                    ? "Loading customers..."
                    : customers.length === 0
                      ? "No customers available"
                      : "Select a customer"}
                </option>

                {customers.map((customer) => (
                  <option key={customer.id} value={customer.id}>
                    {customer.first_name} {customer.last_name} -{" "}
                    {customer.phone}
                  </option>
                ))}
              </select>

              {!loadingCustomers && customers.length === 0 && (
                <p className="mt-2 text-xs text-red-600">
                  Register a customer before adding a vehicle.
                </p>
              )}
            </div>

            <div className="border-t border-slate-200 pt-6">
              <h2 className="mb-4 text-lg font-bold text-slate-800">
                Vehicle Information
              </h2>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="plate_number"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Plate Number *
                  </label>
                  <input
                    id="plate_number"
                    name="plate_number"
                    value={formData.plate_number}
                    onChange={handleChange}
                    maxLength={20}
                    required
                    placeholder="e.g. ABG-2026"
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
                  />
                </div>

                <div>
                  <label
                    htmlFor="year"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Manufacturing Year
                  </label>
                  <input
                    id="year"
                    name="year"
                    type="number"
                    min="1886"
                    max="2100"
                    value={formData.year}
                    onChange={handleChange}
                    placeholder="e.g. 2022"
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
                  />
                </div>

                <div>
                  <label
                    htmlFor="make"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Make *
                  </label>
                  <input
                    id="make"
                    name="make"
                    value={formData.make}
                    onChange={handleChange}
                    maxLength={50}
                    required
                    placeholder="e.g. Toyota"
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
                  />
                </div>

                <div>
                  <label
                    htmlFor="model"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Model *
                  </label>
                  <input
                    id="model"
                    name="model"
                    value={formData.model}
                    onChange={handleChange}
                    maxLength={50}
                    required
                    placeholder="e.g. Corolla"
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
                  />
                </div>

                <div>
                  <label
                    htmlFor="type"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Vehicle Type *
                  </label>
                  <input
                    id="type"
                    name="type"
                    value={formData.type}
                    onChange={handleChange}
                    maxLength={30}
                    required
                    placeholder="e.g. Sedan, SUV, Pickup"
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
                  />
                </div>

                <div>
                  <label
                    htmlFor="mileage"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Mileage (km)
                  </label>
                  <input
                    id="mileage"
                    name="mileage"
                    type="number"
                    min="0"
                    step="1"
                    value={formData.mileage}
                    onChange={handleChange}
                    placeholder="e.g. 45000"
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
                  />
                </div>

                <div>
                  <label
                    htmlFor="color"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Color
                  </label>
                  <input
                    id="color"
                    name="color"
                    value={formData.color}
                    onChange={handleChange}
                    maxLength={30}
                    placeholder="e.g. White"
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
                  />
                </div>

                <div>
                  <label
                    htmlFor="tag"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Vehicle Tag
                  </label>
                  <input
                    id="tag"
                    name="tag"
                    value={formData.tag}
                    onChange={handleChange}
                    maxLength={50}
                    placeholder="Optional"
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="serial"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Serial Number
                  </label>
                  <input
                    id="serial"
                    name="serial"
                    value={formData.serial}
                    onChange={handleChange}
                    maxLength={100}
                    placeholder="Optional vehicle serial number"
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-6 sm:flex-row sm:justify-end">
              <Link
                to="/admin/vehicles"
                className="rounded-lg border border-slate-300 px-5 py-3 text-center text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </Link>

              <button
                type="submit"
                disabled={saving || loadingCustomers || customers.length === 0}
                className="rounded-lg bg-red-600 px-5 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? "Registering..." : "Register Vehicle"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default AddVehicle;
