import { Badge } from "@/components/ui/badge";

const STATUS_STYLES = {
  draft: "bg-slate-100 text-slate-800",
  dispatched: "bg-blue-100 text-blue-800",
  completed: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
};

export function TripStatusBadge({ status }) {
  const label = status?.replace("_", " ") || "unknown";
  return (
    <Badge className={STATUS_STYLES[status] || "bg-gray-100 text-gray-800"} variant="outline">
      {label}
    </Badge>
  );
}
