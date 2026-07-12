import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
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
import { driverService, tripService, vehicleService } from "@/services/tripService";

const emptyForm = {
  source: "",
  destination: "",
  vehicle_id: "",
  driver_id: "",
  cargo_weight: "",
  planned_distance: "",
};

export default function TripForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(emptyForm);
  const [vehicles, setVehicles] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadOptions = async () => {
      try {
        const [vehicleRes, driverRes] = await Promise.allSettled([
          vehicleService.getAll(),
          driverService.getAll(),
        ]);
        if (vehicleRes.status === "fulfilled") setVehicles(vehicleRes.value.data || []);
        if (driverRes.status === "fulfilled") setDrivers(driverRes.value.data || []);
      } catch {
        // Vehicle/driver APIs may not be ready yet from other members.
      }
    };

    loadOptions();
  }, []);

  useEffect(() => {
    if (!isEdit) return;

    const loadTrip = async () => {
      try {
        const { data } = await tripService.getById(id);
        setForm({
          source: data.source,
          destination: data.destination,
          vehicle_id: String(data.vehicle_id),
          driver_id: String(data.driver_id),
          cargo_weight: String(data.cargo_weight),
          planned_distance: String(data.planned_distance),
        });
      } catch (err) {
        setError(err.response?.data?.error || "Failed to load trip");
      }
    };

    loadTrip();
  }, [id, isEdit]);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const payload = {
      source: form.source,
      destination: form.destination,
      vehicle_id: Number(form.vehicle_id),
      driver_id: Number(form.driver_id),
      cargo_weight: Number(form.cargo_weight),
      planned_distance: Number(form.planned_distance),
    };

    try {
      if (isEdit) {
        await tripService.update(id, payload);
      } else {
        await tripService.create(payload);
      }
      navigate("/trips");
    } catch (err) {
      setError(err.response?.data?.error || "Failed to save trip");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 p-6">
      <Button variant="ghost" asChild>
        <Link to="/trips">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Trips
        </Link>
      </Button>

      <Card>
        <CardHeader>
          <CardTitle>{isEdit ? "Edit Trip" : "Create Trip"}</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="source">Source</Label>
                <Input
                  id="source"
                  value={form.source}
                  onChange={(e) => handleChange("source", e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="destination">Destination</Label>
                <Input
                  id="destination"
                  value={form.destination}
                  onChange={(e) => handleChange("destination", e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Vehicle</Label>
                {vehicles.length > 0 ? (
                  <Select value={form.vehicle_id} onValueChange={(v) => handleChange("vehicle_id", v)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select vehicle" />
                    </SelectTrigger>
                    <SelectContent>
                      {vehicles.map((vehicle) => (
                        <SelectItem key={vehicle.id} value={String(vehicle.id)}>
                          {vehicle.registration_number || vehicle.vehicle_name || `Vehicle ${vehicle.id}`}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <Input
                    type="number"
                    placeholder="Vehicle ID (until M2 API ready)"
                    value={form.vehicle_id}
                    onChange={(e) => handleChange("vehicle_id", e.target.value)}
                    required
                  />
                )}
              </div>

              <div className="space-y-2">
                <Label>Driver</Label>
                {drivers.length > 0 ? (
                  <Select value={form.driver_id} onValueChange={(v) => handleChange("driver_id", v)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select driver" />
                    </SelectTrigger>
                    <SelectContent>
                      {drivers.map((driver) => (
                        <SelectItem key={driver.id} value={String(driver.id)}>
                          {driver.name || `Driver ${driver.id}`}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <Input
                    type="number"
                    placeholder="Driver ID (until M3 API ready)"
                    value={form.driver_id}
                    onChange={(e) => handleChange("driver_id", e.target.value)}
                    required
                  />
                )}
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="cargo_weight">Cargo Weight (kg)</Label>
                <Input
                  id="cargo_weight"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.cargo_weight}
                  onChange={(e) => handleChange("cargo_weight", e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="planned_distance">Planned Distance (km)</Label>
                <Input
                  id="planned_distance"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.planned_distance}
                  onChange={(e) => handleChange("planned_distance", e.target.value)}
                  required
                />
              </div>
            </div>

            {error && <p className="text-sm text-red-600">{error}</p>}

            <Button type="submit" disabled={loading}>
              {loading ? "Saving..." : isEdit ? "Update Trip" : "Create Trip"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
