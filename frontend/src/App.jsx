import { BrowserRouter, Link, Route, Routes } from "react-router-dom";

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

function App() {
  return (
    <BrowserRouter>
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
    </BrowserRouter>
  );
}

export default App;
