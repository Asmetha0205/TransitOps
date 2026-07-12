from datetime import datetime
from app.extensions import db
from app.fuel.models import FuelLog
from app.vehicles.models import Vehicle


def list_fuel_logs(vehicle_id=None):
    query = FuelLog.query
    if vehicle_id:
        query = query.filter_by(vehicle_id=vehicle_id)
    return query.order_by(FuelLog.date.desc(), FuelLog.odometer.desc()).all()


def get_fuel_log(fuel_id):
    return FuelLog.query.get(fuel_id)


def validate_fuel_payload(data):
    required = ["vehicle_id", "liters", "cost", "date", "odometer"]
    missing = [field for field in required if data.get(field) in (None, "")]
    if missing:
        raise ValueError(f"Missing required fields: {', '.join(missing)}")

    vehicle = Vehicle.query.get(data["vehicle_id"])
    if not vehicle:
        raise ValueError(f"Vehicle with ID {data['vehicle_id']} does not exist")

    try:
        liters = float(data["liters"])
        if liters <= 0:
            raise ValueError("Liters must be greater than zero")
    except (TypeError, ValueError):
        raise ValueError("Liters must be a valid number")

    try:
        cost = float(data["cost"])
        if cost <= 0:
            raise ValueError("Cost per liter must be greater than zero")
    except (TypeError, ValueError):
        raise ValueError("Cost per liter must be a valid number")

    try:
        odometer = int(data["odometer"])
        if odometer < 0:
            raise ValueError("Odometer must be non-negative")
    except (TypeError, ValueError):
        raise ValueError("Odometer must be a valid integer")

    if "date" in data:
        if isinstance(data["date"], str):
            try:
                datetime.strptime(data["date"], "%Y-%m-%d")
            except ValueError:
                raise ValueError("Invalid date format. Use YYYY-MM-DD")


def create_fuel_log(data):
    validate_fuel_payload(data)

    vehicle_id = data["vehicle_id"]
    liters = float(data["liters"])
    cost = float(data["cost"])
    odometer = int(data["odometer"])
    log_date = (
        datetime.strptime(data["date"], "%Y-%m-%d").date()
        if isinstance(data["date"], str)
        else data["date"]
    )

    # Calculate fuel cost
    fuel_cost = round(liters * cost, 2)

    # Calculate fuel consumption (L/100km)
    # Find the previous fuel log for this vehicle (highest odometer less than current odometer)
    prev_log = (
        FuelLog.query.filter(
            FuelLog.vehicle_id == vehicle_id, FuelLog.odometer < odometer
        )
        .order_by(FuelLog.odometer.desc())
        .first()
    )

    fuel_consumption = 0.0
    if prev_log:
        distance = odometer - prev_log.odometer
        if distance > 0:
            fuel_consumption = round((liters / distance) * 100, 2)

    # Create fuel log
    fuel_log = FuelLog(
        vehicle_id=vehicle_id,
        liters=liters,
        cost=cost,
        date=log_date,
        odometer=odometer,
        fuel_cost=fuel_cost,
        fuel_consumption=fuel_consumption,
    )

    db.session.add(fuel_log)

    # Update vehicle's odometer if this reading is higher
    vehicle = Vehicle.query.get(vehicle_id)
    if vehicle and odometer > vehicle.odometer:
        vehicle.odometer = odometer

    db.session.commit()
    return fuel_log


def delete_fuel_log(fuel_log):
    db.session.delete(fuel_log)
    db.session.commit()
