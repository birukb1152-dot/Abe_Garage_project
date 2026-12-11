import { useEffect, useState } from "react";
import {
  Users,
  Search,
  Plus,
  RefreshCw,
  Phone,
  Eye,
  Pencil,
  Trash2,
  ArrowLeft,
} from "lucide-react";
import { Link } from "react-router-dom";
import { getCustomers, deleteCustomer } from "../api/customers";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Customers() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const dashboardPath =
    user?.role === "receptionist" ? "/receptionist" : "/admin";

  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadCustomers = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await getCustomers();
      setCustomers(data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load customers.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  const handleDelete = async (customer) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${customer.first_name} ${customer.last_name}?`,
    );

    if (!confirmed) return;

    try {
      await deleteCustomer(customer.id);
      setMessage("Customer deleted successfully.");
      await loadCustomers();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete customer.");
    }
  };

  const filteredCustomers = customers.filter((customer) => {
    const fullName =
      `${customer.first_name} ${customer.last_name}`.toLowerCase();

    return (
      fullName.includes(search.toLowerCase()) || customer.phone.includes(search)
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
              <Users size={27} />
              Customer Management
            </h1>

            <p className="mt-1 text-sm text-slate-300">
              Manage your garage customers
            </p>
          </div>

          <Link
            to="/admin/customers/new"
            className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-3 text-sm font-semibold text-white hover:bg-red-700"
          >
            <Plus size={18} />
            Add Customer
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-xl bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Total Customers</p>
                <h2 className="mt-2 text-3xl font-bold text-slate-800">
                  {customers.length}
                </h2>
              </div>
              <div className="rounded-xl bg-red-50 p-3 text-red-600">
                <Users size={25} />
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Search Results</p>
                <h2 className="mt-2 text-3xl font-bold text-slate-800">
                  {filteredCustomers.length}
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
              <h2 className="text-lg font-bold text-slate-800">
                All Customers
              </h2>
              <p className="text-sm text-slate-500">
                View and manage registered customers
              </p>
            </div>

            <div className="flex gap-2">
              <div className="flex items-center rounded-lg border border-slate-300 px-3">
                <Search size={18} className="text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search name or phone..."
                  className="w-full min-w-0 px-3 py-2 text-sm outline-none sm:w-64"
                />
              </div>

              <button
                onClick={loadCustomers}
                disabled={loading}
                className="rounded-lg border border-slate-300 p-3 text-slate-600 hover:bg-slate-100 disabled:opacity-50"
                title="Refresh customers"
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
              Loading customers...
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-sm text-slate-500">
                    <th className="px-4 py-4">Customer</th>
                    <th className="px-4 py-4">Phone Number</th>
                    <th className="px-4 py-4">Customer ID</th>
                    <th className="px-4 py-4 text-center">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredCustomers.map((customer) => (
                    <tr
                      key={customer.id}
                      className="border-b border-slate-100 hover:bg-slate-50"
                    >
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-50 font-bold text-red-600">
                            {customer.first_name.charAt(0)}
                            {customer.last_name.charAt(0)}
                          </div>
                          <span className="font-semibold text-slate-800">
                            {customer.first_name} {customer.last_name}
                          </span>
                        </div>
                      </td>

                      <td className="px-4 py-4 text-sm text-slate-600">
                        <span className="flex items-center gap-2">
                          <Phone size={15} />
                          {customer.phone}
                        </span>
                      </td>

                      <td className="px-4 py-4 text-sm text-slate-600">
                        #{customer.id}
                      </td>

                      <td className="px-4 py-4">
                        <div className="flex justify-center gap-2">
                          <button
                            onClick={() =>
                              navigate(`/admin/customers/${customer.id}`)
                            }
                            title="View customer profile"
                            className="rounded-lg bg-blue-50 p-2 text-blue-600 hover:bg-blue-100"
                          >
                            <Eye size={17} />
                          </button>

                          <button
                            onClick={() =>
                              navigate(`/admin/customers/${customer.id}/edit`)
                            }
                            title="Edit customer"
                            className="rounded-lg bg-amber-50 p-2 text-amber-600 hover:bg-amber-100"
                          >
                            <Pencil size={17} />
                          </button>

                          {user?.role === "admin" && (
                            <button
                              onClick={() => handleDelete(customer)}
                              title="Delete customer"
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

              {filteredCustomers.length === 0 && (
                <div className="py-12 text-center text-slate-500">
                  No customers found.
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default Customers;
