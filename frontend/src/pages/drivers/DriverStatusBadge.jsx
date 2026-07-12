import { Badge } from "@/components/ui/badge";

const STATUS_STYLES = {
  available: "bg-green-100 text-green-800",
  on_trip: "bg-blue-100 text-blue-800",
  off_duty: "bg-slate-100 text-slate-800",
  suspended: "bg-red-100 text-red-800",
};

const STATUS_LABELS = {
  available: "Available",
  on_trip: "On Trip",
  off_duty: "Off Duty",
  suspended: "Suspended",
};

export function DriverStatusBadge({ status }) {
  const label = STATUS_LABELS[status] || status?.replace("_", " ") || "unknown";
  return (
    <Badge className={STATUS_STYLES[status] || "bg-gray-100 text-gray-800"} variant="outline">
      {label}
    </Badge>
  );
}
