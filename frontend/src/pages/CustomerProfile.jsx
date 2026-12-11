import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  UserRound,
  Phone,
  CalendarDays,
  Car,
  ShoppingCart,
} from "lucide-react";
import { getCustomerById } from "../api/customers";
import { useAuth } from "../context/AuthContext";

function CustomerProfile() {
  const { id } = useParams();
  const { user } = useAuth();
  const customersPath =
    user?.role === "receptionist" ? "/admin/customers" : "/admin/customers";

  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadCustomer = async () => {
      try {
        setLoading(true);
        setError("");
        const data = await getCustomerById(id);
        setCustomer(data);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load customer information.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadCustomer();
  }, [id]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100">
        Loading customer...
      </div>
    );
  }

  if (error || !customer) {
    return (
      <div className="min-h-screen bg-slate-100 p-8">
        <p className="text-red-600">{error || "Customer not found."}</p>
        <Link
          to={customersPath}
          className="mt-4 inline-flex items-center gap-2 text-blue-800"
        >
          <ArrowLeft size={18} />
          Back to Customers
        </Link>
      </div>
    );
  }

  const fullName = `${customer.first_name} ${customer.last_name}`;

  return (
    <div className="min-h-screen bg-[#f5f6fa] px-5 py-10 sm:px-10">
      <div className="mx-auto max-w-6xl">
        <Link
          to="/admin/customers"
          className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-red-600"
        >
          <ArrowLeft size={18} />
          Back to Customers
        </Link>

        <div className="relative">
          <div className="absolute bottom-20 left-[59px] top-20 hidden w-px bg-gray-300 sm:block" />

          {/* INFO SECTION */}
          <section className="relative grid grid-cols-1 gap-6 pb-16 sm:grid-cols-[120px_1fr]">
            <div className="flex justify-start sm:justify-center">
              <div className="z-10 flex h-[92px] w-[92px] items-center justify-center rounded-full bg-red-600 text-xl font-bold text-white shadow-sm">
                Info
              </div>
            </div>

            <div className="pt-2">
              <h1 className="mb-4 text-xl font-bold text-[#10265b] sm:text-2xl">
                Customer: {fullName}
              </h1>

              <div className="space-y-2 text-sm text-gray-600">
                <p>
                  <UserRound className="mr-2 inline text-red-600" size={16} />
                  <strong className="text-slate-900">Customer ID:</strong> #
                  {customer.id}
                </p>

                <p>
                  <Phone className="mr-2 inline text-red-600" size={16} />
                  <strong className="text-slate-900">Phone Number:</strong>{" "}
                  {customer.phone}
                </p>

                <p>
                  <CalendarDays
                    className="mr-2 inline text-red-600"
                    size={16}
                  />
                  <strong className="text-slate-900">Registered:</strong>{" "}
                  {customer.created_at
                    ? new Date(customer.created_at).toLocaleDateString()
                    : "Not available"}
                </p>

                <p className="pt-2">
                  <Link
                    to={`/admin/customers/${customer.id}/edit`}
                    className="font-bold text-[#10265b] hover:text-red-600"
                  >
                    Edit customer information
                    <span className="ml-2 text-red-600">✎</span>
                  </Link>
                </p>
              </div>
            </div>
          </section>

          {/* CARS SECTION */}
          <section className="relative grid grid-cols-1 gap-6 pb-16 sm:grid-cols-[120px_1fr]">
            <div className="flex justify-start sm:justify-center">
              <div className="z-10 flex h-[92px] w-[92px] items-center justify-center rounded-full bg-red-600 text-xl font-bold text-white shadow-sm">
                Cars
              </div>
            </div>

            <div className="pt-2">
              <h2 className="mb-5 text-xl font-bold text-[#10265b] sm:text-2xl">
                Vehicles of {customer.first_name}
              </h2>

              <div className="flex min-h-[65px] items-center gap-3 bg-white px-5 py-4 shadow-sm">
                <Car size={20} className="text-red-600" />
                <p className="text-sm text-gray-500">
                  Vehicle information will appear here.
                </p>
              </div>
            </div>
          </section>

          {/* ORDERS SECTION */}
          <section className="relative grid grid-cols-1 gap-6 sm:grid-cols-[120px_1fr]">
            <div className="flex justify-start sm:justify-center">
              <div className="z-10 flex h-[92px] w-[92px] items-center justify-center rounded-full bg-red-600 text-lg font-bold text-white shadow-sm">
                Orders
              </div>
            </div>

            <div className="pt-2">
              <h2 className="mb-5 text-xl font-bold text-[#10265b] sm:text-2xl">
                Orders of {customer.first_name}
              </h2>

              <div className="flex items-center gap-3">
                <ShoppingCart size={20} className="text-red-600" />
                <p className="text-sm text-gray-500">
                  Order history will appear here.
                </p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

export default CustomerProfile;
