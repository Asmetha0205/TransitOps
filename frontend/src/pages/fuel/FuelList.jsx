import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Fuel, Plus, RefreshCw, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { fuelService } from "@/services/fuelService";

export default function FuelList() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadFuelLogs = async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await fuelService.getAll();
      setLogs(data);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to load fuel logs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFuelLogs();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this fuel log?")) return;
    try {
      await fuelService.remove(id);
      loadFuelLogs();
    } catch (err) {
      setError(err.response?.data?.error || "Failed to delete fuel log");
    }
  };

  // Calculate statistics
  const totalCost = logs.reduce((sum, log) => sum + (log.fuel_cost || 0), 0);
  const totalLiters = logs.reduce((sum, log) => sum + (log.liters || 0), 0);
  
  const logsWithConsumption = logs.filter((log) => log.fuel_consumption > 0);
  const avgConsumption =
    logsWithConsumption.length > 0
      ? logsWithConsumption.reduce((sum, log) => sum + log.fuel_consumption, 0) /
        logsWithConsumption.length
      : 0;

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Fuel Management</h1>
          <p className="text-sm text-muted-foreground">
            Track fuel purchases, monitor vehicle consumption efficiency, and manage costs.
          </p>
        </div>
        <Button asChild>
          <Link to="/fuel/new">
            <Plus className="mr-2 h-4 w-4" />
            Log Fuel
          </Link>
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Spend</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{totalCost.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
            <p className="text-xs text-muted-foreground">Cumulative fuel expenditure</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Liters Filled</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalLiters.toFixed(2)} L</div>
            <p className="text-xs text-muted-foreground">Volume of fuel refueled</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Avg Consumption</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {avgConsumption > 0 ? `${avgConsumption.toFixed(2)} L/100km` : "N/A"}
            </div>
            <p className="text-xs text-muted-foreground">Average efficiency across logs</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4">
          <CardTitle>Refueling Logs</CardTitle>
          <Button variant="outline" onClick={loadFuelLogs}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh
          </Button>
        </CardHeader>
        <CardContent>
          {error && <p className="mb-4 text-sm text-red-600">{error}</p>}
          {loading ? (
            <p className="text-sm text-muted-foreground">Loading fuel logs...</p>
          ) : logs.length === 0 ? (
            <div className="py-8 text-center">
              <Fuel className="mx-auto h-12 w-12 text-muted-foreground/50" />
              <h3 className="mt-4 text-lg font-medium">No fuel logs found</h3>
              <p className="mt-1 text-sm text-muted-foreground">Get started by creating a new fuel log entry.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Vehicle</TableHead>
                  <TableHead>Registration</TableHead>
                  <TableHead>Liters</TableHead>
                  <TableHead>Price/L</TableHead>
                  <TableHead>Total Cost</TableHead>
                  <TableHead>Odometer</TableHead>
                  <TableHead>Consumption</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {logs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell className="font-medium">{log.vehicle_name}</TableCell>
                    <TableCell>{log.vehicle_registration}</TableCell>
                    <TableCell>{log.liters.toFixed(2)} L</TableCell>
                    <TableCell>₹{log.cost.toFixed(2)}</TableCell>
                    <TableCell className="font-semibold">₹{log.fuel_cost.toFixed(2)}</TableCell>
                    <TableCell>{log.odometer.toLocaleString()} km</TableCell>
                    <TableCell>
                      {log.fuel_consumption > 0 ? (
                        <span className="font-medium text-emerald-700">{log.fuel_consumption.toFixed(2)} L/100km</span>
                      ) : (
                        <span className="text-muted-foreground italic">Initial log</span>
                      )}
                    </TableCell>
                    <TableCell>{log.date}</TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(log.id)}
                        className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
