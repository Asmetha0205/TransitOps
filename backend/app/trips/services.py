from app.extensions import db
from app.trips.integrations import (
    DRIVER_AVAILABLE,
    DRIVER_ON_TRIP,
    VEHICLE_AVAILABLE,
    VEHICLE_ON_TRIP,
    get_driver,
    get_vehicle,
    update_driver_status,
    update_vehicle_status,
    validate_driver_for_dispatch,
    validate_vehicle_for_dispatch,
)
from app.trips.models import Trip, TripStatus


def list_trips(status=None, search=None):
    query = Trip.query
    if status:
        query = query.filter_by(status=status)
    if search:
        like = f"%{search.lower()}%"
        query = query.filter(
            db.or_(
                db.func.lower(Trip.source).like(like),
                db.func.lower(Trip.destination).like(like),
            )
        )
    return query.order_by(Trip.created_at.desc()).all()


def get_trip(trip_id):
    return Trip.query.get(trip_id)


def create_trip(data):
    trip = Trip(
        source=data["source"].strip(),
        destination=data["destination"].strip(),
        vehicle_id=data["vehicle_id"],
        driver_id=data["driver_id"],
        cargo_weight=float(data["cargo_weight"]),
        planned_distance=float(data["planned_distance"]),
        status=TripStatus.DRAFT,
    )
    db.session.add(trip)
    db.session.commit()
    return trip


def update_trip(trip, data):
    if trip.status != TripStatus.DRAFT:
        raise ValueError("Only draft trips can be edited")

    trip.source = data.get("source", trip.source).strip()
    trip.destination = data.get("destination", trip.destination).strip()
    trip.vehicle_id = data.get("vehicle_id", trip.vehicle_id)
    trip.driver_id = data.get("driver_id", trip.driver_id)
    trip.cargo_weight = float(data.get("cargo_weight", trip.cargo_weight))
    trip.planned_distance = float(data.get("planned_distance", trip.planned_distance))
    db.session.commit()
    return trip


def delete_trip(trip):
    if trip.status != TripStatus.DRAFT:
        raise ValueError("Only draft trips can be deleted")
    db.session.delete(trip)
    db.session.commit()


def dispatch_trip(trip):
    if trip.status != TripStatus.DRAFT:
        raise ValueError("Only draft trips can be dispatched")

    _, vehicle_error = validate_vehicle_for_dispatch(trip.vehicle_id, trip.cargo_weight)
    if vehicle_error:
        raise ValueError(vehicle_error)

    _, driver_error = validate_driver_for_dispatch(trip.driver_id)
    if driver_error:
        raise ValueError(driver_error)

    trip.status = TripStatus.DISPATCHED
    update_vehicle_status(trip.vehicle_id, VEHICLE_ON_TRIP)
    update_driver_status(trip.driver_id, DRIVER_ON_TRIP)
    db.session.commit()
    return trip


def complete_trip(trip):
    if trip.status != TripStatus.DISPATCHED:
        raise ValueError("Only dispatched trips can be completed")

    trip.status = TripStatus.COMPLETED
    update_vehicle_status(trip.vehicle_id, VEHICLE_AVAILABLE)
    update_driver_status(trip.driver_id, DRIVER_AVAILABLE)
    db.session.commit()
    return trip


def cancel_trip(trip):
    if trip.status not in (TripStatus.DRAFT, TripStatus.DISPATCHED):
        raise ValueError("Only draft or dispatched trips can be cancelled")

    was_dispatched = trip.status == TripStatus.DISPATCHED
    trip.status = TripStatus.CANCELLED

    if was_dispatched:
        update_vehicle_status(trip.vehicle_id, VEHICLE_AVAILABLE)
        update_driver_status(trip.driver_id, DRIVER_AVAILABLE)

    db.session.commit()
    return trip


def validate_trip_payload(data, partial=False):
    required = ["source", "destination", "vehicle_id", "driver_id", "cargo_weight", "planned_distance"]
    if not partial:
        missing = [field for field in required if data.get(field) in (None, "")]
        if missing:
            raise ValueError(f"Missing required fields: {', '.join(missing)}")

    if "cargo_weight" in data and float(data["cargo_weight"]) <= 0:
        raise ValueError("Cargo weight must be greater than zero")

    if "planned_distance" in data and float(data["planned_distance"]) <= 0:
        raise ValueError("Planned distance must be greater than zero")

    if "vehicle_id" in data and get_vehicle(data["vehicle_id"]) is None and _vehicle_table_ready():
        raise ValueError(f"Vehicle {data['vehicle_id']} not found")

    if "driver_id" in data and get_driver(data["driver_id"]) is None and _driver_table_ready():
        raise ValueError(f"Driver {data['driver_id']} not found")


def _vehicle_table_ready():
    from app.trips.integrations import _table_exists

    return _table_exists("vehicles")


def _driver_table_ready():
    from app.trips.integrations import _table_exists

    return _table_exists("drivers")
