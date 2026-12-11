import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import Home from "./pages/Home";
import Login from "./pages/Login";
import AdminDashboard from "./pages/AdminDashboard";
import ReceptionistDashboard from "./pages/ReceptionistDashboard";
import Customers from "./pages/Customers";
import AddCustomer from "./pages/AddCustomer";
import CustomerProfile from "./pages/CustomerProfile";
import CustomerEdit from "./pages/CustomerEdit";
import Vehicles from "./pages/Vehicles";
import AddVehicle from "./pages/AddVehicle";
import VehicleProfile from "./pages/VehicleProfile";
import VehicleEdit from "./pages/VehicleEdit";
import ServiceJobs from "./pages/ServiceJobs";
import AddServiceJob from "./pages/AddServiceJob";
import ServiceJobDetails from "./pages/ServiceJobDetails";
import EditServiceJob from "./pages/EditServiceJob";
import ServiceJobParts from "./pages/ServiceJobParts";

function ProtectedRoute({ children, allowedRoles }) {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const dashboardPath =
      user?.role === "admin"
        ? "/admin"
        : user?.role === "receptionist"
          ? "/receptionist"
          : user?.role === "mechanic"
            ? "/mechanic"
            : "/login";

    return <Navigate to={dashboardPath} replace />;
  }

  return children;
}

function Dashboard() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-slate-100 p-8">
      <div className="mx-auto max-w-5xl rounded-xl bg-white p-8 shadow">
        <h1 className="text-3xl font-bold text-slate-800">
          Abe Garage Dashboard
        </h1>

        <p className="mt-4 text-slate-600">
          Welcome, {user.first_name} {user.last_name}
        </p>

        <p className="mt-2 text-slate-600">Role: {user.role}</p>
        {user.role === "mechanic" && (
          <button
            onClick={() => (window.location.href = "/admin/service-jobs")}
            className="mt-6 rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
          >
            View My Service Jobs
          </button>
        )}

        <button
          onClick={logout}
          className="mt-6 rounded-lg bg-red-600 px-5 py-2 text-white hover:bg-red-700"
        >
          Log out
        </button>
      </div>
    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/customers"
        element={
          <ProtectedRoute allowedRoles={["admin", "receptionist"]}>
            <Customers />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/customers/new"
        element={
          <ProtectedRoute allowedRoles={["admin", "receptionist"]}>
            <AddCustomer />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/customers/:id"
        element={
          <ProtectedRoute allowedRoles={["admin", "receptionist"]}>
            <CustomerProfile />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/customers/:id/edit"
        element={
          <ProtectedRoute allowedRoles={["admin", "receptionist"]}>
            <CustomerEdit />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/vehicles"
        element={
          <ProtectedRoute allowedRoles={["admin", "receptionist"]}>
            <Vehicles />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/vehicles/new"
        element={
          <ProtectedRoute allowedRoles={["admin", "receptionist"]}>
            <AddVehicle />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/vehicles/:id"
        element={
          <ProtectedRoute allowedRoles={["admin", "receptionist"]}>
            <VehicleProfile />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/vehicles/:id/edit"
        element={
          <ProtectedRoute allowedRoles={["admin", "receptionist"]}>
            <VehicleEdit />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/service-jobs"
        element={
          <ProtectedRoute allowedRoles={["admin", "receptionist", "mechanic"]}>
            <ServiceJobs />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/service-jobs/new"
        element={
          <ProtectedRoute allowedRoles={["admin", "receptionist"]}>
            <AddServiceJob />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/service-jobs/:id"
        element={
          <ProtectedRoute allowedRoles={["admin", "receptionist", "mechanic"]}>
            <ServiceJobDetails />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/service-jobs/:id/edit"
        element={
          <ProtectedRoute allowedRoles={["admin", "mechanic"]}>
            <EditServiceJob />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/service-jobs/:id/parts"
        element={
          <ProtectedRoute allowedRoles={["admin", "receptionist", "mechanic"]}>
            <ServiceJobParts />
          </ProtectedRoute>
        }
      />

      <Route
        path="/receptionist"
        element={
          <ProtectedRoute allowedRoles={["receptionist"]}>
            <ReceptionistDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/mechanic"
        element={
          <ProtectedRoute allowedRoles={["mechanic"]}>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
