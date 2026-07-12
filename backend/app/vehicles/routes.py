from flask import Blueprint, request, jsonify
from app.vehicles.services import (
    VehicleService,
    ValidationError,
    NotFoundError,
    DuplicateError,
    VehicleServiceError
)

vehicle_bp = Blueprint('vehicles', __name__, url_prefix='/api/vehicles')


@vehicle_bp.route('', methods=['GET'])
def get_all_vehicles():
    """
    Get all vehicles
    
    Returns:
        JSON response with list of all vehicles
    """
    try:
        vehicles = VehicleService.get_all_vehicles()
        
        return jsonify({
            'success': True,
            'message': 'Vehicles retrieved successfully',
            'data': [vehicle.to_dict() for vehicle in vehicles]
        }), 200
        
    except VehicleServiceError as e:
        return jsonify({
            'success': False,
            'message': str(e)
        }), 500


@vehicle_bp.route('/<int:vehicle_id>', methods=['GET'])
def get_vehicle(vehicle_id):
    """
    Get a specific vehicle by ID
    
    Args:
        vehicle_id: The ID of the vehicle to retrieve
        
    Returns:
        JSON response with vehicle data
    """
    try:
        vehicle = VehicleService.get_vehicle_by_id(vehicle_id)
        
        return jsonify({
            'success': True,
            'message': 'Vehicle retrieved successfully',
            'data': vehicle.to_dict()
        }), 200
        
    except NotFoundError as e:
        return jsonify({
            'success': False,
            'message': str(e)
        }), 404
        
    except VehicleServiceError as e:
        return jsonify({
            'success': False,
            'message': str(e)
        }), 500


@vehicle_bp.route('', methods=['POST'])
def create_vehicle():
    """
    Create a new vehicle
    
    Expected JSON body:
        {
            "registration_number": "string",
            "vehicle_name": "string",
            "model": "string",
            "vehicle_type": "Truck|Van|Bike|Car|Bus|Other",
            "max_load_capacity": float,
            "odometer": int (optional, default: 0),
            "acquisition_cost": float,
            "status": "Available|On Trip|In Shop|Retired" (optional, default: Available),
            "region": "string" (optional)
        }
        
    Returns:
        JSON response with created vehicle data
    """
    try:
        # Validate Content-Type header
        if not request.is_json:
            return jsonify({
                'success': False,
                'message': 'Content-Type must be application/json'
            }), 415
        
        data = request.get_json(silent=True)
        
        # Check if JSON is valid
        if data is None:
            return jsonify({
                'success': False,
                'message': 'Invalid JSON payload'
            }), 400
        
        # Check if data is empty
        if not data:
            return jsonify({
                'success': False,
                'message': 'No data provided'
            }), 400
        
        vehicle = VehicleService.create_vehicle(data)
        
        return jsonify({
            'success': True,
            'message': 'Vehicle created successfully',
            'data': vehicle.to_dict()
        }), 201
        
    except ValidationError as e:
        return jsonify({
            'success': False,
            'message': str(e)
        }), 400
        
    except DuplicateError as e:
        return jsonify({
            'success': False,
            'message': str(e)
        }), 409
        
    except VehicleServiceError as e:
        return jsonify({
            'success': False,
            'message': str(e)
        }), 500


@vehicle_bp.route('/<int:vehicle_id>', methods=['PUT'])
def update_vehicle(vehicle_id):
    """
    Update an existing vehicle
    
    Args:
        vehicle_id: The ID of the vehicle to update
        
    Expected JSON body (all fields optional):
        {
            "registration_number": "string",
            "vehicle_name": "string",
            "model": "string",
            "vehicle_type": "Truck|Van|Bike|Car|Bus|Other",
            "max_load_capacity": float,
            "odometer": int,
            "acquisition_cost": float,
            "status": "Available|On Trip|In Shop|Retired",
            "region": "string"
        }
        
    Returns:
        JSON response with updated vehicle data
    """
    try:
        # Validate Content-Type header
        if not request.is_json:
            return jsonify({
                'success': False,
                'message': 'Content-Type must be application/json'
            }), 415
        
        data = request.get_json(silent=True)
        
        # Check if JSON is valid
        if data is None:
            return jsonify({
                'success': False,
                'message': 'Invalid JSON payload'
            }), 400
        
        # Check if data is empty
        if not data:
            return jsonify({
                'success': False,
                'message': 'No data provided'
            }), 400
        
        vehicle = VehicleService.update_vehicle(vehicle_id, data)
        
        return jsonify({
            'success': True,
            'message': 'Vehicle updated successfully',
            'data': vehicle.to_dict()
        }), 200
        
    except NotFoundError as e:
        return jsonify({
            'success': False,
            'message': str(e)
        }), 404
        
    except ValidationError as e:
        return jsonify({
            'success': False,
            'message': str(e)
        }), 400
        
    except DuplicateError as e:
        return jsonify({
            'success': False,
            'message': str(e)
        }), 409
        
    except VehicleServiceError as e:
        return jsonify({
            'success': False,
            'message': str(e)
        }), 500


@vehicle_bp.route('/<int:vehicle_id>', methods=['DELETE'])
def delete_vehicle(vehicle_id):
    """
    Delete a vehicle
    
    Args:
        vehicle_id: The ID of the vehicle to delete
        
    Returns:
        JSON response with success message
    """
    try:
        result = VehicleService.delete_vehicle(vehicle_id)
        
        return jsonify({
            'success': True,
            'message': result['message'],
            'data': result['vehicle']
        }), 200
        
    except NotFoundError as e:
        return jsonify({
            'success': False,
            'message': str(e)
        }), 404
        
    except VehicleServiceError as e:
        return jsonify({
            'success': False,
            'message': str(e)
        }), 500
