import { useState, useEffect } from 'react';
import {
  Truck,
  Plus,
  Search,
  Filter,
  TrendingUp,
  AlertCircle,
  Wrench,
  CheckCircle,
} from 'lucide-react';
import { toast, Toaster } from 'sonner';
import VehicleTable from '@/components/vehicle/VehicleTable';
import VehicleForm from '@/components/vehicle/VehicleForm';
import vehicleService from '@/services/vehicleService';

const VehiclePage = () => {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [vehicleTypeFilter, setVehicleTypeFilter] = useState('All');
  const [showForm, setShowForm] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState({ open: false, vehicle: null });

  // Fetch vehicles on component mount
  useEffect(() => {
    loadVehicles();
  }, []);

  // Load vehicles from API
  const loadVehicles = async () => {
    try {
      setLoading(true);
      const data = await vehicleService.getVehicles();
      setVehicles(data);
    } catch (error) {
      toast.error('Failed to load vehicles', {
        description: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  // Calculate statistics from vehicles data
  const statistics = {
    total: vehicles.length,
    available: vehicles.filter((v) => v.status === 'Available').length,
    onTrip: vehicles.filter((v) => v.status === 'On Trip').length,
    inShop: vehicles.filter((v) => v.status === 'In Shop').length,
  };

  // Filter vehicles based on search and filters
  const filteredVehicles = vehicles.filter((vehicle) => {
    const matchesSearch =
      vehicle.registration_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      vehicle.vehicle_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      vehicle.model.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === 'All' || vehicle.status === statusFilter;
    const matchesType = vehicleTypeFilter === 'All' || vehicle.vehicle_type === vehicleTypeFilter;

    return matchesSearch && matchesStatus && matchesType;
  });

  // Handle add new vehicle
  const handleAddVehicle = () => {
    setEditingVehicle(null);
    setShowForm(true);
  };

  // Handle edit vehicle
  const handleEditVehicle = (vehicle) => {
    setEditingVehicle(vehicle);
    setShowForm(true);
  };

  // Handle view vehicle
  const handleViewVehicle = (vehicle) => {
    toast.info('View Vehicle', {
      description: `Viewing details for ${vehicle.vehicle_name}`,
    });
    // You can implement a modal or navigate to a detail page here
  };

  // Handle delete vehicle - show confirmation dialog
  const handleDeleteVehicle = (vehicle) => {
    setDeleteConfirm({ open: true, vehicle });
  };

  // Confirm delete action
  const confirmDelete = async () => {
    const vehicle = deleteConfirm.vehicle;
    setDeleteConfirm({ open: false, vehicle: null });

    try {
      await vehicleService.deleteVehicle(vehicle.id);
      toast.success('Vehicle deleted successfully', {
        description: `${vehicle.vehicle_name} has been removed from your fleet`,
      });
      loadVehicles(); // Refresh the list
    } catch (error) {
      toast.error('Failed to delete vehicle', {
        description: error.message,
      });
    }
  };

  // Cancel delete action
  const cancelDelete = () => {
    setDeleteConfirm({ open: false, vehicle: null });
  };

  // Handle form submit (create or update)
  const handleFormSubmit = async (data) => {
    try {
      setIsSubmitting(true);

      if (editingVehicle) {
        // Update existing vehicle
        await vehicleService.updateVehicle(editingVehicle.id, data);
        toast.success('Vehicle updated successfully', {
          description: `${data.vehicle_name} has been updated`,
        });
      } else {
        // Create new vehicle
        await vehicleService.createVehicle(data);
        toast.success('Vehicle added successfully', {
          description: `${data.vehicle_name} has been added to your fleet`,
        });
      }

      setShowForm(false);
      setEditingVehicle(null);
      loadVehicles(); // Refresh the list
    } catch (error) {
      toast.error(editingVehicle ? 'Failed to update vehicle' : 'Failed to create vehicle', {
        description: error.message,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle form cancel
  const handleFormCancel = () => {
    setShowForm(false);
    setEditingVehicle(null);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <Toaster position="top-right" richColors />
      
      <div className="max-w-7xl mx-auto">
        {/* Show Form or Vehicle List */}
        {showForm ? (
          <div className="mb-6">
            <VehicleForm
              initialData={editingVehicle}
              onSubmit={handleFormSubmit}
              onCancel={handleFormCancel}
              isSubmitting={isSubmitting}
            />
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="mb-8">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                    <Truck className="w-8 h-8 text-primary" />
                    Vehicle Management
                  </h1>
                  <p className="text-gray-600 mt-1">
                    Manage and track your fleet vehicles
                  </p>
                </div>
                <button
                  onClick={handleAddVehicle}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors shadow-sm font-medium"
                >
                  <Plus className="w-5 h-5" />
                  Add Vehicle
                </button>
              </div>
            </div>

            {/* Statistics Cards */}
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="bg-white rounded-lg border border-border p-6 shadow-sm animate-pulse">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="h-4 bg-gray-200 rounded w-24 mb-2"></div>
                        <div className="h-8 bg-gray-200 rounded w-16"></div>
                      </div>
                      <div className="w-12 h-12 bg-gray-200 rounded-lg"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {/* Total Vehicles */}
                <div className="bg-white rounded-lg border border-border p-6 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground mb-1">
                        Total Vehicles
                      </p>
                      <p className="text-3xl font-bold text-gray-900">{statistics.total}</p>
                    </div>
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                      <Truck className="w-6 h-6 text-blue-600" />
                    </div>
                  </div>
                  <div className="mt-3 flex items-center text-xs text-green-600">
                    <TrendingUp className="w-3 h-3 mr-1" />
                    <span>Fleet growing</span>
                  </div>
                </div>

                {/* Available Vehicles */}
                <div className="bg-white rounded-lg border border-border p-6 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground mb-1">
                        Available
                      </p>
                      <p className="text-3xl font-bold text-gray-900">{statistics.available}</p>
                    </div>
                    <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                      <CheckCircle className="w-6 h-6 text-green-600" />
                    </div>
                  </div>
                  <div className="mt-3 flex items-center text-xs text-muted-foreground">
                    <span>Ready for dispatch</span>
                  </div>
                </div>

                {/* On Trip */}
                <div className="bg-white rounded-lg border border-border p-6 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground mb-1">
                        On Trip
                      </p>
                      <p className="text-3xl font-bold text-gray-900">{statistics.onTrip}</p>
                    </div>
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                      <AlertCircle className="w-6 h-6 text-blue-600" />
                    </div>
                  </div>
                  <div className="mt-3 flex items-center text-xs text-muted-foreground">
                    <span>Currently active</span>
                  </div>
                </div>

                {/* In Shop */}
                <div className="bg-white rounded-lg border border-border p-6 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground mb-1">
                        In Maintenance
                      </p>
                      <p className="text-3xl font-bold text-gray-900">{statistics.inShop}</p>
                    </div>
                    <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                      <Wrench className="w-6 h-6 text-yellow-600" />
                    </div>
                  </div>
                  <div className="mt-3 flex items-center text-xs text-muted-foreground">
                    <span>Under repair</span>
                  </div>
                </div>
              </div>
            )}

            {/* Filters and Search */}
            <div className="bg-white rounded-lg border border-border p-6 mb-6 shadow-sm">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Search Bar */}
                <div className="md:col-span-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search vehicles..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-ring bg-background"
                    />
                  </div>
                </div>

                {/* Status Filter */}
                <div className="md:col-span-1">
                  <div className="relative">
                    <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-ring bg-background appearance-none cursor-pointer"
                    >
                      <option value="All">All Status</option>
                      <option value="Available">Available</option>
                      <option value="On Trip">On Trip</option>
                      <option value="In Shop">In Shop</option>
                      <option value="Retired">Retired</option>
                    </select>
                  </div>
                </div>

                {/* Vehicle Type Filter */}
                <div className="md:col-span-1">
                  <div className="relative">
                    <Truck className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <select
                      value={vehicleTypeFilter}
                      onChange={(e) => setVehicleTypeFilter(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-ring bg-background appearance-none cursor-pointer"
                    >
                      <option value="All">All Types</option>
                      <option value="Truck">Truck</option>
                      <option value="Van">Van</option>
                      <option value="Car">Car</option>
                      <option value="Bus">Bus</option>
                      <option value="Bike">Bike</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Active Filters Summary */}
              {(searchQuery || statusFilter !== 'All' || vehicleTypeFilter !== 'All') && (
                <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
                  <span>Active filters:</span>
                  {searchQuery && (
                    <span className="px-2 py-1 bg-blue-50 text-blue-700 rounded border border-blue-200">
                      Search: "{searchQuery}"
                    </span>
                  )}
                  {statusFilter !== 'All' && (
                    <span className="px-2 py-1 bg-blue-50 text-blue-700 rounded border border-blue-200">
                      Status: {statusFilter}
                    </span>
                  )}
                  {vehicleTypeFilter !== 'All' && (
                    <span className="px-2 py-1 bg-blue-50 text-blue-700 rounded border border-blue-200">
                      Type: {vehicleTypeFilter}
                    </span>
                  )}
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setStatusFilter('All');
                      setVehicleTypeFilter('All');
                    }}
                    className="ml-2 text-xs text-blue-600 hover:text-blue-800 underline"
                  >
                    Clear all
                  </button>
                </div>
              )}
            </div>

            {/* Vehicle Table */}
            <VehicleTable
              vehicles={filteredVehicles}
              onView={handleViewVehicle}
              onEdit={handleEditVehicle}
              onDelete={handleDeleteVehicle}
            />
          </>
        )}

        {/* Delete Confirmation Dialog */}
        {deleteConfirm.open && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Confirm Deletion
              </h3>
              <p className="text-sm text-gray-600 mb-6">
                Are you sure you want to delete <strong>{deleteConfirm.vehicle?.vehicle_name}</strong>? 
                This action cannot be undone.
              </p>
              <div className="flex justify-end gap-3">
                <button
                  onClick={cancelDelete}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmDelete}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition-colors"
                >
                  Delete Vehicle
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default VehiclePage;
