import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useEffect } from "react";

import Login from "@/pages/Login";
import Register from "@/pages/Register";
import Dashboard from "@/pages/Dashboard";
import Reports from "@/pages/Reports";
import AccessDenied from "@/pages/AccessDenied";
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
import AppLayout from "@/components/layout/AppLayout";
import RoleProtectedRoute from "@/components/auth/RoleProtectedRoute";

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
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/access-denied" element={<AccessDenied />} />
        
        {/* Protected routes with AppLayout and RBAC */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <RoleProtectedRoute requiredRoute="dashboard">
                <AppLayout>
                  <Dashboard />
                </AppLayout>
              </RoleProtectedRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <RoleProtectedRoute requiredRoute="dashboard">
                <AppLayout>
                  <Dashboard />
                </AppLayout>
              </RoleProtectedRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/reports"
          element={
            <ProtectedRoute>
              <RoleProtectedRoute requiredRoute="reports">
                <AppLayout>
                  <Reports />
                </AppLayout>
              </RoleProtectedRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/vehicles"
          element={
            <ProtectedRoute>
              <RoleProtectedRoute requiredRoute="vehicles">
                <AppLayout>
                  <VehiclePage />
                </AppLayout>
              </RoleProtectedRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/drivers"
          element={
            <ProtectedRoute>
              <RoleProtectedRoute requiredRoute="drivers">
                <AppLayout>
                  <DriverList />
                </AppLayout>
              </RoleProtectedRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/drivers/new"
          element={
            <ProtectedRoute>
              <RoleProtectedRoute requiredRoute="drivers">
                <AppLayout>
                  <DriverForm />
                </AppLayout>
              </RoleProtectedRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/drivers/:id/edit"
          element={
            <ProtectedRoute>
              <RoleProtectedRoute requiredRoute="drivers">
                <AppLayout>
                  <DriverForm />
                </AppLayout>
              </RoleProtectedRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/trips"
          element={
            <ProtectedRoute>
              <RoleProtectedRoute requiredRoute="trips">
                <AppLayout>
                  <TripList />
                </AppLayout>
              </RoleProtectedRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/trips/new"
          element={
            <ProtectedRoute>
              <RoleProtectedRoute requiredRoute="trips">
                <AppLayout>
                  <TripForm />
                </AppLayout>
              </RoleProtectedRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/trips/:id/edit"
          element={
            <ProtectedRoute>
              <RoleProtectedRoute requiredRoute="trips">
                <AppLayout>
                  <TripForm />
                </AppLayout>
              </RoleProtectedRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/expenses"
          element={
            <ProtectedRoute>
              <RoleProtectedRoute requiredRoute="expenses">
                <AppLayout>
                  <ExpenseList />
                </AppLayout>
              </RoleProtectedRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/expenses/new"
          element={
            <ProtectedRoute>
              <RoleProtectedRoute requiredRoute="expenses">
                <AppLayout>
                  <ExpenseForm />
                </AppLayout>
              </RoleProtectedRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/expenses/:id/edit"
          element={
            <ProtectedRoute>
              <RoleProtectedRoute requiredRoute="expenses">
                <AppLayout>
                  <ExpenseForm />
                </AppLayout>
              </RoleProtectedRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/maintenance"
          element={
            <ProtectedRoute>
              <RoleProtectedRoute requiredRoute="maintenance">
                <AppLayout>
                  <MaintenanceList />
                </AppLayout>
              </RoleProtectedRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/maintenance/new"
          element={
            <ProtectedRoute>
              <RoleProtectedRoute requiredRoute="maintenance">
                <AppLayout>
                  <MaintenanceForm />
                </AppLayout>
              </RoleProtectedRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/fuel"
          element={
            <ProtectedRoute>
              <RoleProtectedRoute requiredRoute="fuel">
                <AppLayout>
                  <FuelList />
                </AppLayout>
              </RoleProtectedRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/fuel/new"
          element={
            <ProtectedRoute>
              <RoleProtectedRoute requiredRoute="fuel">
                <AppLayout>
                  <FuelForm />
                </AppLayout>
              </RoleProtectedRoute>
            </ProtectedRoute>
          }
        />
      </Routes>
    </Router>
  );
}

export default App;
