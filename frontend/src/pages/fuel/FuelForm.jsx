import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import api from "@/services/api";
import { fuelService } from "@/services/fuelService";

const emptyForm = {
  vehicle_id: "",
  liters: "",
  cost: "",
  odometer: "",
  date: new Date().toISOString().split("T")[0],
};

export default function FuelForm() {
  const navigate = useNavigate();
  const [form, setForm] = useState(emptyForm);
  const [vehicles, setVehicles] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadVehicles = async () => {
      try {
        const { data } = await api.get("/vehicles");
        const list = Array.isArray(data) ? data : (data.data || []);
        // Only allow active vehicles if needed, or all vehicles
        setVehicles(list);
      } catch (err) {
        console.error("Failed to load vehicles", err);
      }
    };

    loadVehicles();
  }, []);

  const handleChange = (field, value) => {
    setForm((prev) => {
      const updated = { ...prev, [field]: value };
      
      // Auto-fill odometer when vehicle changes
      if (field === "vehicle_id" && value) {
        const selectedVehicle = vehicles.find((v) => String(v.id) === String(value));
        if (selectedVehicle) {
          updated.odometer = String(selectedVehicle.odometer || 0);
        }
      }
      
      return updated;
    });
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

    const payload = {
      vehicle_id: Number(form.vehicle_id),
      liters: Number(form.liters),
      cost: Number(form.cost),
      odometer: Number(form.odometer),
      date: form.date,
    };

    try {
      await fuelService.create(payload);
      navigate("/fuel");
    } catch (err) {
      setError(err.response?.data?.error || "Failed to log fuel");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 p-6">
      <Button variant="ghost" asChild>
        <Link to="/fuel">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Fuel Logs
        </Link>
      </Button>

      <Card>
        <CardHeader>
          <CardTitle>Log Fuel Purchase</CardTitle>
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
                          {vehicle.registration_number} - {vehicle.vehicle_name}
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
                <Label htmlFor="date">Purchase Date *</Label>
                <Input
                  id="date"
                  type="date"
                  value={form.date}
                  onChange={(e) => handleChange("date", e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="liters">Liters *</Label>
                <Input
                  id="liters"
                  type="number"
                  min="0.01"
                  step="0.01"
                  placeholder="0.00"
                  value={form.liters}
                  onChange={(e) => handleChange("liters", e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="cost">Cost per Liter (₹) *</Label>
                <Input
                  id="cost"
                  type="number"
                  min="0.01"
                  step="0.01"
                  placeholder="0.00"
                  value={form.cost}
                  onChange={(e) => handleChange("cost", e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="odometer">Odometer (km) *</Label>
                <Input
                  id="odometer"
                  type="number"
                  min="0"
                  placeholder="0"
                  value={form.odometer}
                  onChange={(e) => handleChange("odometer", e.target.value)}
                  required
                />
              </div>
            </div>

            {form.liters && form.cost && (
              <div className="rounded-lg bg-muted p-3 text-sm">
                <span className="font-medium">Calculated Fuel Cost: </span>
                <span className="font-semibold text-primary">
                  ₹{(Number(form.liters) * Number(form.cost)).toFixed(2)}
                </span>
              </div>
            )}

            {error && <p className="text-sm text-red-600">{error}</p>}

            <Button type="submit" disabled={loading}>
              {loading ? "Saving..." : "Log Fuel Purchase"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
