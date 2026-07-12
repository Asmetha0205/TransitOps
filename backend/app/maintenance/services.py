from datetime import datetime
from app.extensions import db
from app.maintenance.models import Maintenance, MaintenanceStatus
from app.vehicles.models import Vehicle, VehicleStatusEnum


def list_maintenance(vehicle_id=None, status=None):
    query = Maintenance.query
    if vehicle_id:
        query = query.filter_by(vehicle_id=vehicle_id)
    if status:
        query = query.filter_by(status=status)
    return query.order_by(Maintenance.date.desc()).all()


def get_maintenance(maintenance_id):
    return Maintenance.query.get(maintenance_id)


def validate_maintenance_payload(data):
    required = ["vehicle_id", "maintenance_type", "date"]
    missing = [field for field in required if data.get(field) in (None, "")]
    if missing:
        raise ValueError(f"Missing required fields: {', '.join(missing)}")

    # Check if vehicle exists
    vehicle = Vehicle.query.get(data["vehicle_id"])
    if not vehicle:
        raise ValueError(f"Vehicle with ID {data['vehicle_id']} does not exist")

    # Validate status if provided
    if "status" in data and data["status"] not in MaintenanceStatus.ALL:
        raise ValueError("Invalid maintenance status")

    # Validate date
    if "date" in data:
        if isinstance(data["date"], str):
            try:
                datetime.strptime(data["date"], "%Y-%m-%d")
            except ValueError:
                raise ValueError("Invalid date format. Use YYYY-MM-DD")


def create_maintenance(data):
    validate_maintenance_payload(data)

    maintenance = Maintenance(
        vehicle_id=data["vehicle_id"],
        maintenance_type=data["maintenance_type"].strip(),
        description=(data.get("description") or "").strip() or None,
        date=datetime.strptime(data["date"], "%Y-%m-%d").date()
        if isinstance(data["date"], str)
        else data["date"],
        status=data.get("status", MaintenanceStatus.IN_PROGRESS),
    )

    db.session.add(maintenance)

    # Workflow: Update vehicle status to "In Shop" unless it is "Retired"
    vehicle = Vehicle.query.get(data["vehicle_id"])
    if vehicle.status != VehicleStatusEnum.RETIRED:
        vehicle.status = VehicleStatusEnum.IN_SHOP

    db.session.commit()
    return maintenance


def complete_maintenance(maintenance_id):
    maintenance = Maintenance.query.get(maintenance_id)
    if not maintenance:
        raise ValueError(f"Maintenance record with ID {maintenance_id} not found")

    if maintenance.status == MaintenanceStatus.COMPLETED:
        raise ValueError("Maintenance record is already completed")

    maintenance.status = MaintenanceStatus.COMPLETED

    # Workflow: Update vehicle status to "Available" unless it is "Retired"
    vehicle = Vehicle.query.get(maintenance.vehicle_id)
    if vehicle and vehicle.status != VehicleStatusEnum.RETIRED:
        vehicle.status = VehicleStatusEnum.AVAILABLE

    db.session.commit()
    return maintenance


def delete_maintenance(maintenance):
    db.session.delete(maintenance)
    db.session.commit()
