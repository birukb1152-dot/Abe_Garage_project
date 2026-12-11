import { useState } from "react";
import {
  LayoutDashboard,
  Users,
  Car,
  Wrench,
  LogOut,
  Menu,
  X,
  UserRound,
  ClipboardList,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

const navigation = [
  {
    label: "Dashboard",
    icon: LayoutDashboard,
    path: "/receptionist",
  },
  {
    label: "Customers",
    icon: Users,
    path: "/admin/customers",
  },
  {
    label: "Vehicles",
    icon: Car,
    path: "/admin/vehicles",
  },
  {
    label: "Service Jobs",
    icon: Wrench,
    path: "/admin/service-jobs",
  },
];

function ReceptionistDashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavigation = (path) => {
    setMobileMenuOpen(false);
    navigate(path);
  };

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
              {navigation.map((item) => {
                const Icon = item.icon;
                const active = item.label === "Dashboard";

                return (
                  <button
                    key={item.label}
                    onClick={() => handleNavigation(item.path)}
                    className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left text-sm transition ${
                      active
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
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-700">
                <UserRound size={20} />
              </div>

              <div className="min-w-0">
                <p className="truncate font-semibold">
                  {user?.first_name} {user?.last_name}
                </p>
                <p className="text-xs capitalize text-slate-400">
                  {user?.role}
                </p>
              </div>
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
                  Receptionist Dashboard
                </h1>

                <p className="hidden text-xs text-slate-500 sm:block">
                  Welcome to Abe Garage Management System
                </p>
              </div>
            </div>
          </header>

          <div className="space-y-7 p-5 lg:p-8">
            <section>
              <div className="mb-5">
                <h2 className="text-lg font-bold text-slate-800">
                  Welcome, {user?.first_name}
                </h2>

                <p className="text-sm text-slate-500">
                  Manage customer information, vehicles, and workshop service
                  jobs.
                </p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                <button
                  onClick={() => handleNavigation("/admin/customers")}
                  className="group rounded-xl border border-slate-200 bg-white p-6 text-left shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                    <Users size={25} />
                  </div>

                  <h3 className="text-lg font-bold text-slate-800">
                    Customers
                  </h3>

                  <p className="mt-2 text-sm text-slate-500">
                    Register customers and manage their information.
                  </p>

                  <span className="mt-5 inline-block text-sm font-semibold text-blue-600">
                    View Customers →
                  </span>
                </button>

                <button
                  onClick={() => handleNavigation("/admin/vehicles")}
                  className="group rounded-xl border border-slate-200 bg-white p-6 text-left shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-purple-100 text-purple-600">
                    <Car size={25} />
                  </div>

                  <h3 className="text-lg font-bold text-slate-800">Vehicles</h3>

                  <p className="mt-2 text-sm text-slate-500">
                    Register vehicles and manage customer vehicle records.
                  </p>

                  <span className="mt-5 inline-block text-sm font-semibold text-purple-600">
                    View Vehicles →
                  </span>
                </button>

                <button
                  onClick={() => handleNavigation("/admin/service-jobs")}
                  className="group rounded-xl border border-slate-200 bg-white p-6 text-left shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
                    <Wrench size={25} />
                  </div>

                  <h3 className="text-lg font-bold text-slate-800">
                    Service Jobs
                  </h3>

                  <p className="mt-2 text-sm text-slate-500">
                    Create, view, and manage customer service jobs.
                  </p>

                  <span className="mt-5 inline-block text-sm font-semibold text-amber-600">
                    View Service Jobs →
                  </span>
                </button>
              </div>
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-start gap-4">
                <div className="rounded-xl bg-red-50 p-3 text-red-600">
                  <ClipboardList size={25} />
                </div>

                <div>
                  <h3 className="font-bold text-slate-800">
                    Receptionist Workspace
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    Use the navigation menu to manage customers, vehicles, and
                    service jobs. Parts issuance and returns are available from
                    the service job parts page.
                  </p>
                </div>
              </div>
            </section>

            <footer className="flex items-center justify-center py-3 text-xs text-slate-400">
              Abe Garage Management System
            </footer>
          </div>
        </main>
      </div>
    </div>
  );
}

export default ReceptionistDashboard;
