from datetime import datetime
from enum import Enum as PyEnum
from app.extensions import db


class VehicleTypeEnum(PyEnum):
    """Enum for vehicle types"""
    TRUCK = "Truck"
    VAN = "Van"
    BIKE = "Bike"
    CAR = "Car"
    BUS = "Bus"
    OTHER = "Other"


class VehicleStatusEnum(PyEnum):
    """Enum for vehicle status"""
    AVAILABLE = "Available"
    ON_TRIP = "On Trip"
    IN_SHOP = "In Shop"
    RETIRED = "Retired"


class Vehicle(db.Model):
    """Vehicle model for managing fleet vehicles"""
    
    __tablename__ = 'vehicles'
    
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    registration_number = db.Column(db.String(50), unique=True, nullable=False, index=True)
    vehicle_name = db.Column(db.String(100), nullable=False)
    model = db.Column(db.String(100), nullable=False)
    vehicle_type = db.Column(
        db.Enum(VehicleTypeEnum),
        nullable=False,
        default=VehicleTypeEnum.OTHER
    )
    # Business rule: capacity must be > 0 (enforced at DB level)
    max_load_capacity = db.Column(db.Float, nullable=False)
    # Business rule: odometer must be >= 0 (enforced at DB level)
    odometer = db.Column(db.Integer, nullable=False, default=0)
    # Business rule: acquisition cost must be > 0 (enforced at DB level)
    acquisition_cost = db.Column(db.Float, nullable=False)
    
    # Database-level constraints for data integrity
    __table_args__ = (
        db.CheckConstraint('max_load_capacity > 0', name='check_capacity_positive'),
        db.CheckConstraint('odometer >= 0', name='check_odometer_non_negative'),
        db.CheckConstraint('acquisition_cost > 0', name='check_cost_positive'),
    )
    status = db.Column(
        db.Enum(VehicleStatusEnum),
        nullable=False,
        default=VehicleStatusEnum.AVAILABLE
    )
    region = db.Column(db.String(100), nullable=True)
    created_at = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)
    updated_at = db.Column(
        db.DateTime,
        nullable=False,
        default=datetime.utcnow,
        onupdate=datetime.utcnow
    )
    
    def __repr__(self):
        """String representation of Vehicle"""
        return (
            f"<Vehicle(id={self.id}, "
            f"registration_number='{self.registration_number}', "
            f"vehicle_name='{self.vehicle_name}', "
            f"status='{self.status.value}')>"
        )
    
    def to_dict(self):
        """Convert Vehicle object to dictionary for JSON serialization"""
        return {
            'id': self.id,
            'registration_number': self.registration_number,
            'vehicle_name': self.vehicle_name,
            'model': self.model,
            'vehicle_type': self.vehicle_type.value,
            'max_load_capacity': self.max_load_capacity,
            'odometer': self.odometer,
            'acquisition_cost': self.acquisition_cost,
            'status': self.status.value,
            'region': self.region,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }
