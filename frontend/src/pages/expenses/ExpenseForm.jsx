import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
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
import { expenseService } from "@/services/expenseService";
import { tripService } from "@/services/tripService";

const emptyForm = {
  category: "",
  amount: "",
  trip_id: "",
  expense_date: new Date().toISOString().slice(0, 10),
  description: "",
};

export default function ExpenseForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(emptyForm);
  const [categories, setCategories] = useState([]);
  const [trips, setTrips] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadOptions = async () => {
      try {
        const [categoryRes, tripRes] = await Promise.all([
          expenseService.getCategories(),
          tripService.getAll(),
        ]);
        setCategories(categoryRes.data);
        setTrips(tripRes.data);
      } catch {
        // Non-blocking if options fail to load.
      }
    };

    loadOptions();
  }, []);

  useEffect(() => {
    if (!isEdit) return;

    const loadExpense = async () => {
      try {
        const { data } = await expenseService.getById(id);
        setForm({
          category: data.category,
          amount: String(data.amount),
          trip_id: data.trip_id ? String(data.trip_id) : "",
          expense_date: data.expense_date,
          description: data.description || "",
        });
      } catch (err) {
        setError(err.response?.data?.error || "Failed to load expense");
      }
    };

    loadExpense();
  }, [id, isEdit]);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const payload = {
      category: form.category,
      amount: Number(form.amount),
      expense_date: form.expense_date,
      description: form.description,
      trip_id: form.trip_id ? Number(form.trip_id) : null,
    };

    try {
      if (isEdit) {
        await expenseService.update(id, payload);
      } else {
        await expenseService.create(payload);
      }
      navigate("/expenses");
    } catch (err) {
      setError(err.response?.data?.error || "Failed to save expense");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 p-6">
      <Button variant="ghost" asChild>
        <Link to="/expenses">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Expenses
        </Link>
      </Button>

      <Card>
        <CardHeader>
          <CardTitle>{isEdit ? "Edit Expense" : "Create Expense"}</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Category</Label>
                <Select value={form.category} onValueChange={(v) => handleChange("category", v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category.value} value={category.value}>
                        {category.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="amount">Amount (₹)</Label>
                <Input
                  id="amount"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.amount}
                  onChange={(e) => handleChange("amount", e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Linked Trip (optional)</Label>
                <Select value={form.trip_id || "none"} onValueChange={(v) => handleChange("trip_id", v === "none" ? "" : v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select trip" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    {trips.map((trip) => (
                      <SelectItem key={trip.id} value={String(trip.id)}>
                        #{trip.id} {trip.source} → {trip.destination}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="expense_date">Expense Date</Label>
                <Input
                  id="expense_date"
                  type="date"
                  value={form.expense_date}
                  onChange={(e) => handleChange("expense_date", e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={form.description}
                onChange={(e) => handleChange("description", e.target.value)}
                placeholder="Optional notes"
              />
            </div>

            {error && <p className="text-sm text-red-600">{error}</p>}

            <Button type="submit" disabled={loading}>
              {loading ? "Saving..." : isEdit ? "Update Expense" : "Create Expense"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
