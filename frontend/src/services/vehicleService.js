import axios from 'axios';

// Base API URL - update this based on your backend configuration
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
const VEHICLE_API_URL = `${API_BASE_URL}/api/vehicles`;

/**
 * Vehicle Service - Handles all vehicle-related API calls
 */
class VehicleService {
  /**
   * Get all vehicles
   * @returns {Promise<Array>} Array of vehicle objects
   */
  async getVehicles() {
    try {
      const response = await axios.get(VEHICLE_API_URL);
      
      if (response.data.success) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || 'Failed to fetch vehicles');
      }
    } catch (error) {
      console.error('Error fetching vehicles:', error);
      throw this._handleError(error);
    }
  }

  /**
   * Get a single vehicle by ID
   * @param {number} vehicleId - Vehicle ID
   * @returns {Promise<Object>} Vehicle object
   */
  async getVehicle(vehicleId) {
    try {
      const response = await axios.get(`${VEHICLE_API_URL}/${vehicleId}`);
      
      if (response.data.success) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || 'Failed to fetch vehicle');
      }
    } catch (error) {
      console.error(`Error fetching vehicle ${vehicleId}:`, error);
      throw this._handleError(error);
    }
  }

  /**
   * Create a new vehicle
   * @param {Object} vehicleData - Vehicle data
   * @returns {Promise<Object>} Created vehicle object
   */
  async createVehicle(vehicleData) {
    try {
      const response = await axios.post(VEHICLE_API_URL, vehicleData);
      
      if (response.data.success) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || 'Failed to create vehicle');
      }
    } catch (error) {
      console.error('Error creating vehicle:', error);
      throw this._handleError(error);
    }
  }

  /**
   * Update an existing vehicle
   * @param {number} vehicleId - Vehicle ID
   * @param {Object} vehicleData - Updated vehicle data
   * @returns {Promise<Object>} Updated vehicle object
   */
  async updateVehicle(vehicleId, vehicleData) {
    try {
      const response = await axios.put(`${VEHICLE_API_URL}/${vehicleId}`, vehicleData);
      
      if (response.data.success) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || 'Failed to update vehicle');
      }
    } catch (error) {
      console.error(`Error updating vehicle ${vehicleId}:`, error);
      throw this._handleError(error);
    }
  }

  /**
   * Delete a vehicle
   * @param {number} vehicleId - Vehicle ID
   * @returns {Promise<Object>} Deletion response
   */
  async deleteVehicle(vehicleId) {
    try {
      const response = await axios.delete(`${VEHICLE_API_URL}/${vehicleId}`);
      
      if (response.data.success) {
        return response.data;
      } else {
        throw new Error(response.data.message || 'Failed to delete vehicle');
      }
    } catch (error) {
      console.error(`Error deleting vehicle ${vehicleId}:`, error);
      throw this._handleError(error);
    }
  }

  /**
   * Handle API errors and return user-friendly messages
   * @private
   * @param {Error} error - Error object
   * @returns {Error} Formatted error
   */
  _handleError(error) {
    if (error.response) {
      // Server responded with error status
      const message = error.response.data?.message || error.message;
      const status = error.response.status;
      
      switch (status) {
        case 400:
          return new Error(`Validation Error: ${message}`);
        case 404:
          return new Error(`Not Found: ${message}`);
        case 409:
          return new Error(`Conflict: ${message}`);
        case 500:
          return new Error(`Server Error: ${message}`);
        default:
          return new Error(`Error: ${message}`);
      }
    } else if (error.request) {
      // Request made but no response received
      return new Error('Network Error: Unable to reach the server. Please check your connection.');
    } else {
      // Something else happened
      return new Error(error.message || 'An unexpected error occurred');
    }
  }
}

// Export singleton instance
const vehicleService = new VehicleService();
export default vehicleService;
