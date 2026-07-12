from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from app.extensions import db
from app.vehicles.models import Vehicle, VehicleTypeEnum, VehicleStatusEnum
import logging

# Configure logger for vehicle service
logger = logging.getLogger(__name__)


class VehicleServiceError(Exception):
    """Base exception for Vehicle service errors"""
    pass


class ValidationError(VehicleServiceError):
    """Exception raised for validation errors"""
    pass


class NotFoundError(VehicleServiceError):
    """Exception raised when vehicle is not found"""
    pass


class DuplicateError(VehicleServiceError):
    """Exception raised for duplicate registration numbers"""
    pass


class VehicleService:
    """Service class for Vehicle business logic and database operations"""
    
    @staticmethod
    def _validate_vehicle_data(data, is_update=False):
        """
        Validate vehicle data against business rules
        
        Args:
            data: Dictionary containing vehicle data
            is_update: Boolean indicating if this is an update operation
            
        Raises:
            ValidationError: If validation fails
        """
        # Required fields for creation
        if not is_update:
            required_fields = [
                'registration_number',
                'vehicle_name',
                'model',
                'vehicle_type',
                'max_load_capacity',
                'acquisition_cost'
            ]
            
            missing_fields = [field for field in required_fields if field not in data]
            if missing_fields:
                raise ValidationError(
                    f"Missing required fields: {', '.join(missing_fields)}"
                )
        
        # Validate registration_number
        if 'registration_number' in data:
            reg_number = data.get('registration_number', '').strip()
            if not reg_number:
                raise ValidationError("Registration number cannot be empty")
            if len(reg_number) > 50:
                raise ValidationError("Registration number cannot exceed 50 characters")
        
        # Validate vehicle_name
        if 'vehicle_name' in data:
            vehicle_name = data.get('vehicle_name', '').strip()
            if not vehicle_name:
                raise ValidationError("Vehicle name cannot be empty")
            if len(vehicle_name) > 100:
                raise ValidationError("Vehicle name cannot exceed 100 characters")
        
        # Validate model
        if 'model' in data:
            model = data.get('model', '').strip()
            if not model:
                raise ValidationError("Model cannot be empty")
            if len(model) > 100:
                raise ValidationError("Model cannot exceed 100 characters")
        
        # Validate vehicle_type
        if 'vehicle_type' in data:
            vehicle_type = data.get('vehicle_type')
            valid_types = [vt.value for vt in VehicleTypeEnum]
            if vehicle_type not in valid_types:
                raise ValidationError(
                    f"Invalid vehicle type. Must be one of: {', '.join(valid_types)}"
                )
        
        # Validate max_load_capacity (must be > 0)
        if 'max_load_capacity' in data:
            try:
                capacity = float(data.get('max_load_capacity'))
                if capacity <= 0:
                    raise ValidationError("Maximum load capacity must be greater than 0")
            except (TypeError, ValueError):
                raise ValidationError("Maximum load capacity must be a valid number")
        
        # Validate odometer (must be >= 0)
        if 'odometer' in data:
            try:
                odometer = int(data.get('odometer'))
                if odometer < 0:
                    raise ValidationError("Odometer reading cannot be negative")
            except (TypeError, ValueError):
                raise ValidationError("Odometer must be a valid integer")
        
        # Validate acquisition_cost (must be > 0)
        if 'acquisition_cost' in data:
            try:
                cost = float(data.get('acquisition_cost'))
                if cost <= 0:
                    raise ValidationError("Acquisition cost must be greater than 0")
            except (TypeError, ValueError):
                raise ValidationError("Acquisition cost must be a valid number")
        
        # Validate status
        if 'status' in data:
            status = data.get('status')
            valid_statuses = [vs.value for vs in VehicleStatusEnum]
            if status not in valid_statuses:
                raise ValidationError(
                    f"Invalid status. Must be one of: {', '.join(valid_statuses)}"
                )
        
        # Validate region (optional but limited length)
        if 'region' in data and data.get('region') is not None:
            region = str(data.get('region')).strip()
            if len(region) > 100:
                raise ValidationError("Region cannot exceed 100 characters")
    
    @staticmethod
    def create_vehicle(data):
        """
        Create a new vehicle
        
        Args:
            data: Dictionary containing vehicle data
            
        Returns:
            Vehicle: The created vehicle object
            
        Raises:
            ValidationError: If validation fails
            DuplicateError: If registration number already exists
            VehicleServiceError: For other database errors
        """
        try:
            logger.info(f"Attempting to create vehicle with registration: {data.get('registration_number')}")
            
            # Validate data
            VehicleService._validate_vehicle_data(data, is_update=False)
            
            # Check for duplicate registration number
            existing = Vehicle.query.filter_by(
                registration_number=data.get('registration_number')
            ).first()
            
            if existing:
                raise DuplicateError(
                    f"Vehicle with registration number '{data.get('registration_number')}' already exists"
                )
            
            # Convert enum strings to enum objects
            vehicle_type = VehicleTypeEnum(data.get('vehicle_type'))
            status = VehicleStatusEnum(data.get('status', VehicleStatusEnum.AVAILABLE.value))
            
            # Create vehicle instance
            vehicle = Vehicle(
                registration_number=data.get('registration_number').strip(),
                vehicle_name=data.get('vehicle_name').strip(),
                model=data.get('model').strip(),
                vehicle_type=vehicle_type,
                max_load_capacity=float(data.get('max_load_capacity')),
                odometer=int(data.get('odometer', 0)),
                acquisition_cost=float(data.get('acquisition_cost')),
                status=status,
                region=data.get('region', '').strip() if data.get('region') else None
            )
            
            # Add to database
            db.session.add(vehicle)
            db.session.commit()
            
            logger.info(f"Successfully created vehicle ID: {vehicle.id}, Registration: {vehicle.registration_number}")
            return vehicle
            
        except (ValidationError, DuplicateError):
            db.session.rollback()
            logger.warning(f"Validation/Duplicate error while creating vehicle: {data.get('registration_number')}")
            raise
        except IntegrityError as e:
            db.session.rollback()
            logger.error(f"Integrity error creating vehicle: {str(e)}")
            raise DuplicateError(
                f"Vehicle with registration number '{data.get('registration_number')}' already exists"
            )
        except SQLAlchemyError as e:
            db.session.rollback()
            logger.error(f"Database error creating vehicle: {str(e)}")
            raise VehicleServiceError(f"Database error occurred: {str(e)}")
        except Exception as e:
            db.session.rollback()
            logger.error(f"Unexpected error creating vehicle: {str(e)}")
            raise VehicleServiceError(f"Unexpected error occurred: {str(e)}")
    
    @staticmethod
    def get_all_vehicles():
        """
        Retrieve all vehicles
        
        Returns:
            List[Vehicle]: List of all vehicle objects
            
        Raises:
            VehicleServiceError: For database errors
        """
        try:
            vehicles = Vehicle.query.order_by(Vehicle.created_at.desc()).all()
            return vehicles
            
        except SQLAlchemyError as e:
            raise VehicleServiceError(f"Database error occurred: {str(e)}")
        except Exception as e:
            raise VehicleServiceError(f"Unexpected error occurred: {str(e)}")
    
    @staticmethod
    def get_vehicle_by_id(vehicle_id):
        """
        Retrieve a vehicle by ID
        
        Args:
            vehicle_id: The ID of the vehicle to retrieve
            
        Returns:
            Vehicle: The vehicle object
            
        Raises:
            NotFoundError: If vehicle is not found
            VehicleServiceError: For database errors
        """
        try:
            vehicle = Vehicle.query.get(vehicle_id)
            
            if not vehicle:
                raise NotFoundError(f"Vehicle with ID {vehicle_id} not found")
            
            return vehicle
            
        except NotFoundError:
            raise
        except SQLAlchemyError as e:
            raise VehicleServiceError(f"Database error occurred: {str(e)}")
        except Exception as e:
            raise VehicleServiceError(f"Unexpected error occurred: {str(e)}")
    
    @staticmethod
    def update_vehicle(vehicle_id, data):
        """
        Update an existing vehicle
        
        Args:
            vehicle_id: The ID of the vehicle to update
            data: Dictionary containing fields to update
            
        Returns:
            Vehicle: The updated vehicle object
            
        Raises:
            NotFoundError: If vehicle is not found
            ValidationError: If validation fails
            DuplicateError: If updated registration number already exists
            VehicleServiceError: For other database errors
        """
        try:
            # Retrieve vehicle
            vehicle = Vehicle.query.get(vehicle_id)
            
            if not vehicle:
                raise NotFoundError(f"Vehicle with ID {vehicle_id} not found")
            
            # Validate update data
            VehicleService._validate_vehicle_data(data, is_update=True)
            
            # Check for duplicate registration number if being updated
            if 'registration_number' in data:
                new_reg_number = data.get('registration_number').strip()
                if new_reg_number != vehicle.registration_number:
                    existing = Vehicle.query.filter_by(
                        registration_number=new_reg_number
                    ).first()
                    
                    if existing:
                        raise DuplicateError(
                            f"Vehicle with registration number '{new_reg_number}' already exists"
                        )
                    vehicle.registration_number = new_reg_number
            
            # Update fields
            if 'vehicle_name' in data:
                vehicle.vehicle_name = data.get('vehicle_name').strip()
            
            if 'model' in data:
                vehicle.model = data.get('model').strip()
            
            if 'vehicle_type' in data:
                vehicle.vehicle_type = VehicleTypeEnum(data.get('vehicle_type'))
            
            if 'max_load_capacity' in data:
                vehicle.max_load_capacity = float(data.get('max_load_capacity'))
            
            if 'odometer' in data:
                vehicle.odometer = int(data.get('odometer'))
            
            if 'acquisition_cost' in data:
                vehicle.acquisition_cost = float(data.get('acquisition_cost'))
            
            if 'status' in data:
                vehicle.status = VehicleStatusEnum(data.get('status'))
            
            if 'region' in data:
                vehicle.region = data.get('region', '').strip() if data.get('region') else None
            
            # Commit changes
            db.session.commit()
            
            return vehicle
            
        except (NotFoundError, ValidationError, DuplicateError):
            db.session.rollback()
            raise
        except IntegrityError as e:
            db.session.rollback()
            raise DuplicateError(
                f"Vehicle with registration number '{data.get('registration_number')}' already exists"
            )
        except SQLAlchemyError as e:
            db.session.rollback()
            raise VehicleServiceError(f"Database error occurred: {str(e)}")
        except Exception as e:
            db.session.rollback()
            raise VehicleServiceError(f"Unexpected error occurred: {str(e)}")
    
    @staticmethod
    def delete_vehicle(vehicle_id):
        """
        Delete a vehicle by ID
        
        Args:
            vehicle_id: The ID of the vehicle to delete
            
        Returns:
            dict: Success message with deleted vehicle details
            
        Raises:
            NotFoundError: If vehicle is not found
            VehicleServiceError: For database errors
        """
        try:
            # Retrieve vehicle
            vehicle = Vehicle.query.get(vehicle_id)
            
            if not vehicle:
                raise NotFoundError(f"Vehicle with ID {vehicle_id} not found")
            
            # Store vehicle data before deletion
            vehicle_data = {
                'id': vehicle.id,
                'registration_number': vehicle.registration_number,
                'vehicle_name': vehicle.vehicle_name
            }
            
            # Delete vehicle
            db.session.delete(vehicle)
            db.session.commit()
            
            return {
                'message': 'Vehicle deleted successfully',
                'vehicle': vehicle_data
            }
            
        except NotFoundError:
            db.session.rollback()
            raise
        except SQLAlchemyError as e:
            db.session.rollback()
            raise VehicleServiceError(f"Database error occurred: {str(e)}")
        except Exception as e:
            db.session.rollback()
            raise VehicleServiceError(f"Unexpected error occurred: {str(e)}")
