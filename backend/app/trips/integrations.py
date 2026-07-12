"""Cross-module lookups for vehicles and drivers without owning those packages."""

from datetime import date
from sqlalchemy import text

from app.extensions import db


VEHICLE_ON_TRIP = "on_trip"
VEHICLE_AVAILABLE = "available"
VEHICLE_IN_SHOP = "in_shop"
VEHICLE_RETIRED = "retired"

DRIVER_ON_TRIP = "on_trip"
DRIVER_AVAILABLE = "available"
DRIVER_SUSPENDED = "suspended"


def _table_exists(table_name):
    result = db.session.execute(
        text(
            "SELECT COUNT(*) FROM information_schema.tables "
            "WHERE table_schema = DATABASE() AND table_name = :name"
        ),
        {"name": table_name},
    ).scalar()
    return bool(result)


def get_vehicle(vehicle_id):
    if not _table_exists("vehicles"):
        return None
    row = db.session.execute(
        text(
            "SELECT id, status, maximum_load_capacity "
            "FROM vehicles WHERE id = :id"
        ),
        {"id": vehicle_id},
    ).mappings().first()
    return dict(row) if row else None


def get_driver(driver_id):
    if not _table_exists("drivers"):
        return None
    row = db.session.execute(
        text(
            "SELECT id, status, license_expiry_date "
            "FROM drivers WHERE id = :id"
        ),
        {"id": driver_id},
    ).mappings().first()
    return dict(row) if row else None


def update_vehicle_status(vehicle_id, status):
    if not _table_exists("vehicles"):
        return
    db.session.execute(
        text("UPDATE vehicles SET status = :status WHERE id = :id"),
        {"status": status, "id": vehicle_id},
    )


def update_driver_status(driver_id, status):
    if not _table_exists("drivers"):
        return
    db.session.execute(
        text("UPDATE drivers SET status = :status WHERE id = :id"),
        {"status": status, "id": driver_id},
    )


def validate_vehicle_for_dispatch(vehicle_id, cargo_weight):
    vehicle = get_vehicle(vehicle_id)
    if vehicle is None:
        return None, f"Vehicle {vehicle_id} not found"

    status = str(vehicle.get("status", "")).lower()
    if status == VEHICLE_RETIRED:
        return None, "Retired vehicles cannot be dispatched"
    if status == VEHICLE_IN_SHOP:
        return None, "Vehicles in shop cannot be dispatched"
    if status == VEHICLE_ON_TRIP:
        return None, "Vehicle is already on a trip"

    capacity = vehicle.get("maximum_load_capacity")
    if capacity is not None and cargo_weight > float(capacity):
        return None, "Cargo weight exceeds vehicle capacity"

    return vehicle, None


def validate_driver_for_dispatch(driver_id):
    driver = get_driver(driver_id)
    if driver is None:
        return None, f"Driver {driver_id} not found"

    status = str(driver.get("status", "")).lower()
    if status == DRIVER_SUSPENDED:
        return None, "Suspended drivers cannot be assigned to trips"
    if status == DRIVER_ON_TRIP:
        return None, "Driver is already on a trip"

    expiry = driver.get("license_expiry_date")
    if expiry and expiry < date.today():
        return None, "Driver license has expired"

    return driver, None
