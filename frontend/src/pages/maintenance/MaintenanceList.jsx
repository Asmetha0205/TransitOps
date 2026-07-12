import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle, Plus, RefreshCw, Trash2, Wrench } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { maintenanceService } from "@/services/maintenanceService";

const STATUS_STYLES = {
  "In Progress": "bg-yellow-100 text-yellow-800 border-yellow-200",
  "Completed": "bg-green-100 text-green-800 border-green-200",
};

export default function MaintenanceList() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const loadMaintenance = async () => {
    setLoading(true);
    setError("");
    try {
      const params = {};
      if (statusFilter !== "all") params.status = statusFilter;
      const { data } = await maintenanceService.getAll(params);
      setRecords(data);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to load maintenance records");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMaintenance();
  }, [statusFilter]);

  const handleComplete = async (id) => {
    if (!window.confirm("Mark this maintenance as completed? This will set the vehicle status back to Available.")) return;
    try {
      await maintenanceService.complete(id);
      loadMaintenance();
    } catch (err) {
      setError(err.response?.data?.error || "Failed to complete maintenance");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this maintenance record?")) return;
    try {
      await maintenanceService.remove(id);
      loadMaintenance();
    } catch (err) {
      setError(err.response?.data?.error || "Failed to delete record");
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Maintenance Management</h1>
          <p className="text-sm text-muted-foreground">
            Schedule vehicle maintenance, track service histories, and update fleet status.
          </p>
        </div>
        <Button asChild>
          <Link to="/maintenance/new">
            <Plus className="mr-2 h-4 w-4" />
            New Maintenance
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4">
          <CardTitle>Service Records</CardTitle>
          <div className="flex items-center gap-2">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="In Progress">In Progress</SelectItem>
                <SelectItem value="Completed">Completed</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" onClick={loadMaintenance}>
              <RefreshCw className="mr-2 h-4 w-4" />
              Refresh
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {error && <p className="mb-4 text-sm text-red-600">{error}</p>}
          {loading ? (
            <p className="text-sm text-muted-foreground">Loading maintenance records...</p>
          ) : records.length === 0 ? (
            <div className="py-8 text-center">
              <Wrench className="mx-auto h-12 w-12 text-muted-foreground/50" />
              <h3 className="mt-4 text-lg font-medium">No service records found</h3>
              <p className="mt-1 text-sm text-muted-foreground">Get started by creating a new maintenance entry.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Vehicle</TableHead>
                  <TableHead>Registration</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {records.map((record) => (
                  <TableRow key={record.id}>
                    <TableCell className="font-medium">{record.vehicle_name}</TableCell>
                    <TableCell>{record.vehicle_registration}</TableCell>
                    <TableCell>{record.maintenance_type}</TableCell>
                    <TableCell className="max-w-xs truncate" title={record.description}>
                      {record.description || <span className="text-muted-foreground italic">No description</span>}
                    </TableCell>
                    <TableCell>{record.date}</TableCell>
                    <TableCell>
                      <Badge className={STATUS_STYLES[record.status] || "bg-gray-100 text-gray-800"} variant="outline">
                        {record.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        {record.status === "In Progress" && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleComplete(record.id)}
                            className="h-8 text-green-700 hover:text-green-800 hover:bg-green-50"
                          >
                            <CheckCircle className="mr-1 h-3.5 w-3.5" />
                            Complete
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(record.id)}
                          className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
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
