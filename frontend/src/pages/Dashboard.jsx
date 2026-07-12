import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Car, Users, MapPin, DollarSign, Fuel, Wrench, ArrowRight } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { authService } from "@/services/authService";
import vehicleService from "@/services/vehicleService";
import { tripService } from "@/services/tripService";
import { expenseService } from "@/services/expenseService";
import { fuelService } from "@/services/fuelService";
import { maintenanceService } from "@/services/maintenanceService";

function Dashboard() {
  const navigate = useNavigate();
  const user = authService.getUser();
  const [stats, setStats] = useState({
    vehicles: 0,
    drivers: 0,
    activeTrips: 0,
    expenses: 0,
    fuel: 0,
    maintenance: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authService.isAuthenticated()) {
      navigate("/login");
      return;
    }

    fetchStats();
  }, [navigate]);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const [vehicles, trips, expenses, fuel, maintenance] = await Promise.allSettled([
        vehicleService.getVehicles().catch(() => ({ data: [] })),
        tripService.getAll().catch(() => ({ data: [] })),
        expenseService.getAll().catch(() => ({ data: [] })),
        fuelService.getAll().catch(() => ({ data: [] })),
        maintenanceService.getAll().catch(() => ({ data: [] })),
      ]);

      setStats({
        vehicles: vehicles.status === "fulfilled" ? (Array.isArray(vehicles.value.data) ? vehicles.value.data.length : vehicles.value.data?.data?.length || 0) : 0,
        drivers: 12, // Mock value - will be updated when driver API is available
        activeTrips: trips.status === "fulfilled" ? (Array.isArray(trips.value.data) ? trips.value.data.filter(t => t.status === "active").length : 0) : 0,
        expenses: expenses.status === "fulfilled" ? (Array.isArray(expenses.value.data) ? expenses.value.data.length : 0) : 0,
        fuel: fuel.status === "fulfilled" ? (Array.isArray(fuel.value.data) ? fuel.value.data.length : 0) : 0,
        maintenance: maintenance.status === "fulfilled" ? (Array.isArray(maintenance.value.data) ? maintenance.value.data.filter(m => m.status === "pending").length : 0) : 0,
      });
    } catch (error) {
      console.error("Error fetching stats:", error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: "Total Vehicles",
      value: stats.vehicles,
      icon: Car,
      color: "bg-blue-500",
      href: "/vehicles",
    },
    {
      title: "Total Drivers",
      value: stats.drivers,
      icon: Users,
      color: "bg-green-500",
      href: "/drivers",
    },
    {
      title: "Active Trips",
      value: stats.activeTrips,
      icon: MapPin,
      color: "bg-purple-500",
      href: "/trips",
    },
    {
      title: "Total Expenses",
      value: stats.expenses,
      icon: DollarSign,
      color: "bg-orange-500",
      href: "/expenses",
    },
    {
      title: "Fuel Records",
      value: stats.fuel,
      icon: Fuel,
      color: "bg-cyan-500",
      href: "/fuel",
    },
    {
      title: "Maintenance Records",
      value: stats.maintenance,
      icon: Wrench,
      color: "bg-red-500",
      href: "/maintenance",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Welcome back, {user?.full_name || "User"}!
        </h1>
        <p className="text-muted-foreground mt-2">
          Here's what's happening with your transit operations today.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {statCards.map((stat) => (
          <Card
            key={stat.title}
            className="cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() => navigate(stat.href)}
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {stat.title}
              </CardTitle>
              <div className={`p-2 rounded-lg ${stat.color}`}>
                <stat.icon className="h-4 w-4 text-white" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{loading ? "..." : stat.value}</div>
              <p className="text-xs text-muted-foreground mt-1 flex items-center">
                View details <ArrowRight className="h-3 w-3 ml-1" />
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Info */}
      <Card>
        <CardHeader>
          <CardTitle>Account Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <p className="text-sm text-muted-foreground">Name</p>
              <p className="font-medium">{user?.full_name || "N/A"}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Email</p>
              <p className="font-medium">{user?.email || "N/A"}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Role</p>
              <p className="font-medium">{user?.role || "N/A"}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default Dashboard;
