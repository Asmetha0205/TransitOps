import { BrowserRouter as Router, Routes, Route, Navigate, Link } from "react-router-dom";
import { useEffect } from "react";

import Login from "@/pages/Login";
import Register from "@/pages/Register";
import Dashboard from "@/pages/Dashboard";
import TripList from "@/pages/trips/TripList";
import TripForm from "@/pages/trips/TripForm";
import ExpenseList from "@/pages/expenses/ExpenseList";
import ExpenseForm from "@/pages/expenses/ExpenseForm";
import DriverList from "@/pages/drivers/DriverList";
import DriverForm from "@/pages/drivers/DriverForm";
import VehiclePage from "./pages/vehicles/VehiclePage";
import MaintenanceList from "@/pages/maintenance/MaintenanceList";
import MaintenanceForm from "@/pages/maintenance/MaintenanceForm";
import FuelList from "@/pages/fuel/FuelList";
import FuelForm from "@/pages/fuel/FuelForm";
import { authService } from "@/services/authService";

function ProtectedRoute({ children }) {
  const isAuthenticated = authService.isAuthenticated();

  useEffect(() => {
    if (!isAuthenticated) {
      window.location.href = "/login";
    }
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return null;
  }

  return children;
}

function App() {
  const isAuthenticated = authService.isAuthenticated();

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/"
          element={
            isAuthenticated ? (
              <div className="min-h-svh bg-background">
                <header className="border-b bg-white">
                  <div className="mx-auto flex max-w-7xl items-center gap-6 p-4">
                    <h1 className="text-lg font-semibold">TransitOps</h1>
                    <nav className="flex gap-4 text-sm">
                      <Link to="/trips" className="text-muted-foreground hover:text-foreground">
                        Trips
                      </Link>
                      <Link to="/expenses" className="text-muted-foreground hover:text-foreground">
                        Expenses
                      </Link>
                      <Link to="/drivers" className="text-muted-foreground hover:text-foreground">
                        Drivers
                      </Link>
                      <Link to="/vehicles" className="text-muted-foreground hover:text-foreground">
                        Vehicles
                      </Link>
                      <Link to="/maintenance" className="text-muted-foreground hover:text-foreground">
                        Maintenance
                      </Link>
                      <Link to="/fuel" className="text-muted-foreground hover:text-foreground">
                        Fuel
                      </Link>
                    </nav>
                  </div>
                </header>

                <Routes>
                  <Route path="/" element={<TripList />} />
                  <Route path="/trips" element={<TripList />} />
                  <Route path="/trips/new" element={<TripForm />} />
                  <Route path="/trips/:id/edit" element={<TripForm />} />
                  <Route path="/expenses" element={<ExpenseList />} />
                  <Route path="/expenses/new" element={<ExpenseForm />} />
                  <Route path="/expenses/:id/edit" element={<ExpenseForm />} />
                  <Route path="/drivers" element={<DriverList />} />
                  <Route path="/drivers/new" element={<DriverForm />} />
                  <Route path="/drivers/:id/edit" element={<DriverForm />} />
                  <Route path="/vehicles" element={<VehiclePage />} />
                  <Route path="/maintenance" element={<MaintenanceList />} />
                  <Route path="/maintenance/new" element={<MaintenanceForm />} />
                  <Route path="/fuel" element={<FuelList />} />
                  <Route path="/fuel/new" element={<FuelForm />} />
                </Routes>
              </div>
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route path="/trips" element={<ProtectedRoute><TripList /></ProtectedRoute>} />
        <Route path="/trips/new" element={<ProtectedRoute><TripForm /></ProtectedRoute>} />
        <Route path="/trips/:id/edit" element={<ProtectedRoute><TripForm /></ProtectedRoute>} />
        <Route path="/expenses" element={<ProtectedRoute><ExpenseList /></ProtectedRoute>} />
        <Route path="/expenses/new" element={<ProtectedRoute><ExpenseForm /></ProtectedRoute>} />
        <Route path="/expenses/:id/edit" element={<ProtectedRoute><ExpenseForm /></ProtectedRoute>} />
        <Route path="/drivers" element={<ProtectedRoute><DriverList /></ProtectedRoute>} />
        <Route path="/drivers/new" element={<ProtectedRoute><DriverForm /></ProtectedRoute>} />
        <Route path="/drivers/:id/edit" element={<ProtectedRoute><DriverForm /></ProtectedRoute>} />
        <Route path="/vehicles" element={<ProtectedRoute><VehiclePage /></ProtectedRoute>} />
        <Route path="/maintenance" element={<ProtectedRoute><MaintenanceList /></ProtectedRoute>} />
        <Route path="/maintenance/new" element={<ProtectedRoute><MaintenanceForm /></ProtectedRoute>} />
        <Route path="/fuel" element={<ProtectedRoute><FuelList /></ProtectedRoute>} />
        <Route path="/fuel/new" element={<ProtectedRoute><FuelForm /></ProtectedRoute>} />
      </Routes>
    </Router>
  );
}

export default App;
