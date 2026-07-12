import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import api from "@/services/api";
import { maintenanceService } from "@/services/maintenanceService";

const MAINTENANCE_TYPES = [
  "Preventive",
  "Repair",
  "Inspection",
  "Odometer Service",
  "Tire Replacement",
  "Oil Change",
  "Other",
];

const emptyForm = {
  vehicle_id: "",
  maintenance_type: "",
  description: "",
  date: new Date().toISOString().split("T")[0],
};

export default function MaintenanceForm() {
  const navigate = useNavigate();
  const [form, setForm] = useState(emptyForm);
  const [vehicles, setVehicles] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadVehicles = async () => {
      try {
        const { data } = await api.get("/vehicles");
        // API returns { success: true, data: [...] } or list directly
        const list = Array.isArray(data) ? data : (data.data || []);
        // Filter out retired vehicles to prevent setting them to In Shop (optional but good practice)
        setVehicles(list);
      } catch (err) {
        console.error("Failed to load vehicles", err);
      }
    };

    loadVehicles();
  }, []);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (!form.vehicle_id) {
      setError("Please select a vehicle");
      setLoading(false);
      return;
    }

    if (!form.maintenance_type) {
      setError("Please select a maintenance type");
      setLoading(false);
      return;
    }

    const payload = {
      vehicle_id: Number(form.vehicle_id),
      maintenance_type: form.maintenance_type,
      description: form.description,
      date: form.date,
    };

    try {
      await maintenanceService.create(payload);
      navigate("/maintenance");
    } catch (err) {
      setError(err.response?.data?.error || "Failed to schedule maintenance");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 p-6">
      <Button variant="ghost" asChild>
        <Link to="/maintenance">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Maintenance
        </Link>
      </Button>

      <Card>
        <CardHeader>
          <CardTitle>Schedule Vehicle Maintenance</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Vehicle *</Label>
                {vehicles.length > 0 ? (
                  <Select value={form.vehicle_id} onValueChange={(v) => handleChange("vehicle_id", v)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select vehicle" />
                    </SelectTrigger>
                    <SelectContent>
                      {vehicles.map((vehicle) => (
                        <SelectItem key={vehicle.id} value={String(vehicle.id)}>
                          {vehicle.registration_number} - {vehicle.vehicle_name} ({vehicle.status})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <Input
                    type="number"
                    placeholder="Enter Vehicle ID"
                    value={form.vehicle_id}
                    onChange={(e) => handleChange("vehicle_id", e.target.value)}
                    required
                  />
                )}
              </div>

              <div className="space-y-2">
                <Label>Maintenance Type *</Label>
                <Select
                  value={form.maintenance_type}
                  onValueChange={(v) => handleChange("maintenance_type", v)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    {MAINTENANCE_TYPES.map((type) => (
                      <SelectItem key={type} value={type}>
                        {type}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="date">Scheduled Date *</Label>
                <Input
                  id="date"
                  type="date"
                  value={form.date}
                  onChange={(e) => handleChange("date", e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Describe the issues or required service details..."
                value={form.description}
                onChange={(e) => handleChange("description", e.target.value)}
                rows={4}
              />
            </div>

            {error && <p className="text-sm text-red-600">{error}</p>}

            <Button type="submit" disabled={loading}>
              {loading ? "Scheduling..." : "Create Maintenance"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
