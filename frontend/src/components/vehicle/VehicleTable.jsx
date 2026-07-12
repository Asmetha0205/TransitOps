import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Eye, Pencil, Trash2, Truck, Package, Car, Bus, Bike, Box } from 'lucide-react';

const VehicleTable = ({ 
  vehicles = [], 
  onView, 
  onEdit, 
  onDelete 
}) => {
  // Status badge component with color coding
  const StatusBadge = ({ status }) => {
    const statusConfig = {
      Available: {
        bg: 'bg-green-100',
        text: 'text-green-800',
        border: 'border-green-200',
        dot: 'bg-green-500',
      },
      'On Trip': {
        bg: 'bg-blue-100',
        text: 'text-blue-800',
        border: 'border-blue-200',
        dot: 'bg-blue-500',
      },
      'In Shop': {
        bg: 'bg-yellow-100',
        text: 'text-yellow-800',
        border: 'border-yellow-200',
        dot: 'bg-yellow-500',
      },
      Retired: {
        bg: 'bg-red-100',
        text: 'text-red-800',
        border: 'border-red-200',
        dot: 'bg-red-500',
      },
    };

    const config = statusConfig[status] || {
      bg: 'bg-gray-100',
      text: 'text-gray-800',
      border: 'border-gray-200',
      dot: 'bg-gray-500',
    };

    return (
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${config.bg} ${config.text} ${config.border}`}
      >
        <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
        {status}
      </span>
    );
  };

  // Vehicle type icon component
  const VehicleTypeIcon = ({ type }) => {
    const iconProps = { className: 'w-4 h-4' };

    const icons = {
      Truck: <Truck {...iconProps} />,
      Van: <Package {...iconProps} />,
      Car: <Car {...iconProps} />,
      Bus: <Bus {...iconProps} />,
      Bike: <Bike {...iconProps} />,
      Other: <Box {...iconProps} />,
    };

    return icons[type] || <Truck {...iconProps} />;
  };

  // Format currency in Indian Rupees
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Format number with thousand separators
  const formatNumber = (num) => {
    return new Intl.NumberFormat('en-IN').format(num);
  };

  // Empty state
  if (!vehicles || vehicles.length === 0) {
    return (
      <div className="bg-white rounded-lg border border-border shadow-sm overflow-hidden">
        <div className="p-12 text-center">
          <div className="flex flex-col items-center justify-center text-muted-foreground">
            <Truck className="w-16 h-16 mb-4 opacity-30" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              No vehicles found
            </h3>
            <p className="text-sm max-w-md">
              Try adjusting your filters or add a new vehicle to get started with your fleet management.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-border shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50 hover:bg-muted/50">
              <TableHead className="font-semibold text-xs uppercase tracking-wider">
                Registration
              </TableHead>
              <TableHead className="font-semibold text-xs uppercase tracking-wider">
                Vehicle Name
              </TableHead>
              <TableHead className="font-semibold text-xs uppercase tracking-wider">
                Model
              </TableHead>
              <TableHead className="font-semibold text-xs uppercase tracking-wider">
                Type
              </TableHead>
              <TableHead className="font-semibold text-xs uppercase tracking-wider text-right">
                Capacity (kg)
              </TableHead>
              <TableHead className="font-semibold text-xs uppercase tracking-wider text-right">
                Odometer (km)
              </TableHead>
              <TableHead className="font-semibold text-xs uppercase tracking-wider text-right">
                Cost
              </TableHead>
              <TableHead className="font-semibold text-xs uppercase tracking-wider">
                Status
              </TableHead>
              <TableHead className="font-semibold text-xs uppercase tracking-wider text-center">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {vehicles.map((vehicle) => (
              <TableRow key={vehicle.id} className="hover:bg-muted/30">
                <TableCell className="font-medium text-gray-900">
                  <div className="flex flex-col">
                    <span className="font-semibold">{vehicle.registration_number}</span>
                    {vehicle.region && (
                      <span className="text-xs text-muted-foreground mt-0.5">
                        {vehicle.region}
                      </span>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="font-medium text-gray-900">
                    {vehicle.vehicle_name}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="text-sm text-gray-700">{vehicle.model}</div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <VehicleTypeIcon type={vehicle.vehicle_type} />
                    <span className="text-sm font-medium">{vehicle.vehicle_type}</span>
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  <span className="font-medium text-gray-900">
                    {formatNumber(vehicle.max_load_capacity)}
                  </span>
                </TableCell>
                <TableCell className="text-right">
                  <span className="text-gray-900">
                    {formatNumber(vehicle.odometer)}
                  </span>
                </TableCell>
                <TableCell className="text-right">
                  <span className="font-medium text-gray-900">
                    {formatCurrency(vehicle.acquisition_cost)}
                  </span>
                </TableCell>
                <TableCell>
                  <StatusBadge status={vehicle.status} />
                </TableCell>
                <TableCell>
                  <div className="flex items-center justify-center gap-2">
                    <button
                      onClick={() => onView && onView(vehicle)}
                      className="inline-flex items-center justify-center w-9 h-9 rounded-md hover:bg-blue-50 text-blue-600 hover:text-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1"
                      title="View Details"
                      aria-label={`View details for ${vehicle.vehicle_name}`}
                      type="button"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onEdit && onEdit(vehicle)}
                      className="inline-flex items-center justify-center w-9 h-9 rounded-md hover:bg-gray-100 text-gray-600 hover:text-gray-900 transition-colors focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-1"
                      title="Edit Vehicle"
                      aria-label={`Edit ${vehicle.vehicle_name}`}
                      type="button"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onDelete && onDelete(vehicle)}
                      className="inline-flex items-center justify-center w-9 h-9 rounded-md hover:bg-red-50 text-red-600 hover:text-red-700 transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-1"
                      title="Delete Vehicle"
                      aria-label={`Delete ${vehicle.vehicle_name}`}
                      type="button"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Table Footer with count */}
      <div className="px-6 py-4 border-t border-border bg-muted/30">
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <div>
            Showing <span className="font-medium text-gray-900">{vehicles.length}</span>{' '}
            {vehicles.length === 1 ? 'vehicle' : 'vehicles'}
          </div>
          <div className="text-xs">
            Page 1 of 1
          </div>
        </div>
      </div>
    </div>
  );
};

export default VehicleTable;
