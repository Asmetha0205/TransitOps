import { useState } from "react";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

// Mock data for reports
const tripsData = [
  { name: "Mon", completed: 12, active: 5, cancelled: 2 },
  { name: "Tue", completed: 15, active: 8, cancelled: 1 },
  { name: "Wed", completed: 18, active: 6, cancelled: 3 },
  { name: "Thu", completed: 14, active: 7, cancelled: 2 },
  { name: "Fri", completed: 20, active: 10, cancelled: 1 },
  { name: "Sat", completed: 8, active: 4, cancelled: 0 },
  { name: "Sun", completed: 6, active: 3, cancelled: 0 },
];

const expensesData = [
  { name: "Jan", amount: 4500 },
  { name: "Feb", amount: 5200 },
  { name: "Mar", amount: 4800 },
  { name: "Apr", amount: 6100 },
  { name: "May", amount: 5500 },
  { name: "Jun", amount: 5800 },
];

const fuelData = [
  { name: "Vehicle A", cost: 1200 },
  { name: "Vehicle B", cost: 980 },
  { name: "Vehicle C", cost: 1500 },
  { name: "Vehicle D", cost: 850 },
  { name: "Vehicle E", cost: 1100 },
];

const maintenanceData = [
  { name: "Completed", value: 45 },
  { name: "In Progress", value: 12 },
  { name: "Pending", value: 8 },
];

const COLORS = ["#22c55e", "#3b82f6", "#f59e0b"];

function Reports() {
  const [selectedPeriod, setSelectedPeriod] = useState("week");

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Reports</h1>
          <p className="text-muted-foreground mt-2">
            Overview of your transit operations analytics
          </p>
        </div>
        <select
          value={selectedPeriod}
          onChange={(e) => setSelectedPeriod(e.target.value)}
          className="px-3 py-2 border rounded-md bg-background"
        >
          <option value="week">This Week</option>
          <option value="month">This Month</option>
          <option value="year">This Year</option>
        </select>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Trips Overview */}
        <Card className="col-span-2">
          <CardHeader>
            <CardTitle>Trips Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={tripsData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="completed" fill="#22c55e" name="Completed" />
                <Bar dataKey="active" fill="#3b82f6" name="Active" />
                <Bar dataKey="cancelled" fill="#ef4444" name="Cancelled" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Expenses Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Monthly Expenses</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={expensesData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="amount"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  name="Amount ($)"
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Fuel Cost Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Fuel Cost by Vehicle</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={fuelData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="name" type="category" width={80} />
                <Tooltip />
                <Legend />
                <Bar dataKey="cost" fill="#06b6d4" name="Cost ($)" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Maintenance Summary */}
        <Card className="col-span-2">
          <CardHeader>
            <CardTitle>Maintenance Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-center">
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={maintenanceData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) =>
                      `${name}: ${(percent * 100).toFixed(0)}%`
                    }
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {maintenanceData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default Reports;
