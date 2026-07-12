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
import { driverService } from "@/services/driverService";

const emptyForm = {
  name: "",
  license_number: "",
  license_category: "",
  license_expiry_date: "",
  contact_number: "",
  safety_score: "100",
  status: "available",
};

const LICENSE_CATEGORIES = ["LMV", "HMV", "MCWG", "MCWOG", "TRANS"];

export default function DriverForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isEdit) return;

    const loadDriver = async () => {
      try {
        const { data } = await driverService.getById(id);
        setForm({
          name: data.name,
          license_number: data.license_number,
          license_category: data.license_category,
          license_expiry_date: data.license_expiry_date,
          contact_number: data.contact_number,
          safety_score: String(data.safety_score),
          status: data.status,
        });
      } catch (err) {
        setError(err.response?.data?.error || "Failed to load driver");
      }
    };

    loadDriver();
  }, [id, isEdit]);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (!form.license_category) {
      setError("Please select a License Category");
      setLoading(false);
      return;
    }

    const payload = {
      name: form.name,
      license_number: form.license_number,
      license_category: form.license_category,
      license_expiry_date: form.license_expiry_date,
      contact_number: form.contact_number,
      safety_score: Number(form.safety_score),
      status: form.status,
    };

    try {
      if (isEdit) {
        await driverService.update(id, payload);
      } else {
        await driverService.create(payload);
      }
      navigate("/drivers");
    } catch (err) {
      setError(err.response?.data?.error || "Failed to save driver");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 p-6">
      <Button variant="ghost" asChild>
        <Link to="/drivers">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Drivers
        </Link>
      </Button>

      <Card>
        <CardHeader>
          <CardTitle>{isEdit ? "Edit Driver" : "Create Driver"}</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  value={form.name}
                  onChange={(e) => handleChange("name", e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contact_number">Contact Number</Label>
                <Input
                  id="contact_number"
                  value={form.contact_number}
                  onChange={(e) => handleChange("contact_number", e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="license_number">License Number</Label>
                <Input
                  id="license_number"
                  value={form.license_number}
                  onChange={(e) => handleChange("license_number", e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>License Category *</Label>
                <Select
                  value={form.license_category}
                  onValueChange={(v) => handleChange("license_category", v)}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {LICENSE_CATEGORIES.map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="license_expiry_date">License Expiry Date</Label>
                <Input
                  id="license_expiry_date"
                  type="date"
                  value={form.license_expiry_date}
                  onChange={(e) => handleChange("license_expiry_date", e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="safety_score">Safety Score (0–100)</Label>
                <Input
                  id="safety_score"
                  type="number"
                  min="0"
                  max="100"
                  step="0.1"
                  value={form.safety_score}
                  onChange={(e) => handleChange("safety_score", e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={form.status} onValueChange={(v) => handleChange("status", v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="available">Available</SelectItem>
                  <SelectItem value="on_trip">On Trip</SelectItem>
                  <SelectItem value="off_duty">Off Duty</SelectItem>
                  <SelectItem value="suspended">Suspended</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {error && <p className="text-sm text-red-600">{error}</p>}

            <Button type="submit" disabled={loading}>
              {loading ? "Saving..." : isEdit ? "Update Driver" : "Create Driver"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
