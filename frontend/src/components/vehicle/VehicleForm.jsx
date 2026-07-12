import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Save, X, Truck } from 'lucide-react';

// Validation schema using Zod
const vehicleFormSchema = z.object({
  registration_number: z
    .string()
    .min(1, 'Registration number is required')
    .max(50, 'Registration number cannot exceed 50 characters')
    .trim(),
  vehicle_name: z
    .string()
    .min(1, 'Vehicle name is required')
    .max(100, 'Vehicle name cannot exceed 100 characters')
    .trim(),
  model: z
    .string()
    .min(1, 'Model is required')
    .max(100, 'Model cannot exceed 100 characters')
    .trim(),
  vehicle_type: z.enum(['Truck', 'Van', 'Bike', 'Car', 'Bus', 'Other'], {
    required_error: 'Please select a vehicle type',
  }),
  max_load_capacity: z
    .string()
    .refine((val) => !isNaN(Number(val)) && Number(val) > 0, {
      message: 'Capacity must be greater than 0',
    })
    .transform((val) => Number(val)),
  odometer: z
    .string()
    .refine((val) => !isNaN(Number(val)) && Number(val) >= 0, {
      message: 'Odometer cannot be negative',
    })
    .transform((val) => Number(val)),
  acquisition_cost: z
    .string()
    .refine((val) => !isNaN(Number(val)) && Number(val) > 0, {
      message: 'Acquisition cost must be greater than 0',
    })
    .transform((val) => Number(val)),
  status: z.enum(['Available', 'On Trip', 'In Shop', 'Retired'], {
    required_error: 'Please select a status',
  }),
  region: z
    .string()
    .max(100, 'Region cannot exceed 100 characters')
    .trim()
    .optional()
    .or(z.literal('')),
});

const VehicleForm = ({
  initialData = null,
  onSubmit,
  onCancel,
  isSubmitting = false,
}) => {
  const isEditMode = !!initialData;

  // Initialize form with React Hook Form
  const form = useForm({
    resolver: zodResolver(vehicleFormSchema),
    defaultValues: {
      registration_number: initialData?.registration_number || '',
      vehicle_name: initialData?.vehicle_name || '',
      model: initialData?.model || '',
      vehicle_type: initialData?.vehicle_type || 'Truck',
      max_load_capacity: initialData?.max_load_capacity?.toString() || '',
      odometer: initialData?.odometer?.toString() || '0',
      acquisition_cost: initialData?.acquisition_cost?.toString() || '',
      status: initialData?.status || 'Available',
      region: initialData?.region || '',
    },
  });

  const handleFormSubmit = (data) => {
    onSubmit(data);
  };

  return (
    <div className="bg-white rounded-lg border border-border shadow-sm p-6">
      {/* Form Header */}
      <div className="mb-6 pb-4 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
            <Truck className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900">
              {isEditMode ? 'Edit Vehicle' : 'Add New Vehicle'}
            </h2>
            <p className="text-sm text-muted-foreground">
              {isEditMode
                ? 'Update vehicle information below'
                : 'Fill in the vehicle details to add to your fleet'}
            </p>
          </div>
        </div>
      </div>

      {/* Form */}
      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-6">
          {/* Basic Information Section */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wide">
              Basic Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Registration Number */}
              <FormField
                control={form.control}
                name="registration_number"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Registration Number <span className="text-red-500">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g., MH-12-AB-1234"
                        {...field}
                        className="font-mono"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Vehicle Name */}
              <FormField
                control={form.control}
                name="vehicle_name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Vehicle Name <span className="text-red-500">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Tata Ace Gold" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Model */}
              <FormField
                control={form.control}
                name="model"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Model <span className="text-red-500">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Ace Gold 2023" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Vehicle Type */}
              <FormField
                control={form.control}
                name="vehicle_type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Vehicle Type <span className="text-red-500">*</span>
                    </FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select vehicle type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Truck">Truck</SelectItem>
                        <SelectItem value="Van">Van</SelectItem>
                        <SelectItem value="Car">Car</SelectItem>
                        <SelectItem value="Bus">Bus</SelectItem>
                        <SelectItem value="Bike">Bike</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>

          {/* Technical Specifications Section */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wide">
              Technical Specifications
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Maximum Load Capacity */}
              <FormField
                control={form.control}
                name="max_load_capacity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Max Load Capacity (kg) <span className="text-red-500">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="e.g., 750"
                        {...field}
                        min="0.01"
                        step="0.01"
                        onInput={(e) => {
                          // Prevent negative values in real-time
                          if (e.target.value && parseFloat(e.target.value) < 0) {
                            e.target.value = '';
                          }
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Odometer */}
              <FormField
                control={form.control}
                name="odometer"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Odometer (km) <span className="text-red-500">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="e.g., 45000"
                        {...field}
                        min="0"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Acquisition Cost */}
              <FormField
                control={form.control}
                name="acquisition_cost"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Acquisition Cost (₹) <span className="text-red-500">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="e.g., 550000"
                        {...field}
                        min="0.01"
                        step="0.01"
                        onInput={(e) => {
                          // Prevent negative values in real-time
                          if (e.target.value && parseFloat(e.target.value) < 0) {
                            e.target.value = '';
                          }
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>

          {/* Status and Location Section */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wide">
              Status & Location
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Status */}
              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Status <span className="text-red-500">*</span>
                    </FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Available">
                          <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-green-500" />
                            Available
                          </div>
                        </SelectItem>
                        <SelectItem value="On Trip">
                          <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-blue-500" />
                            On Trip
                          </div>
                        </SelectItem>
                        <SelectItem value="In Shop">
                          <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-yellow-500" />
                            In Shop
                          </div>
                        </SelectItem>
                        <SelectItem value="Retired">
                          <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-red-500" />
                            Retired
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Region */}
              <FormField
                control={form.control}
                name="region"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Region (Optional)</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Mumbai, Delhi" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
            <button
              type="button"
              onClick={onCancel}
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 px-4 py-2.5 border border-input rounded-lg text-sm font-medium text-gray-700 hover:bg-muted transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <X className="w-4 h-4" />
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
            >
              <Save className="w-4 h-4" />
              {isSubmitting
                ? 'Saving...'
                : isEditMode
                ? 'Update Vehicle'
                : 'Add Vehicle'}
            </button>
          </div>
        </form>
      </Form>
    </div>
  );
};

export default VehicleForm;
