from flask import Blueprint, jsonify, request
from app.fuel import services
from app.vehicles.models import Vehicle

fuel_bp = Blueprint("fuel", __name__)


def _error(message, status=400):
    return jsonify({"error": message}), status


@fuel_bp.get("")
def list_fuel_logs():
    vehicle_id = request.args.get("vehicle_id", type=int)
    logs = services.list_fuel_logs(vehicle_id=vehicle_id)

    result = []
    for log in logs:
        d = log.to_dict()
        vehicle = Vehicle.query.get(log.vehicle_id)
        if vehicle:
            d["vehicle_registration"] = vehicle.registration_number
            d["vehicle_name"] = vehicle.vehicle_name
        else:
            d["vehicle_registration"] = "Unknown"
            d["vehicle_name"] = "Unknown"
        result.append(d)

    return jsonify(result)


@fuel_bp.post("")
def create_fuel_log():
    data = request.get_json(silent=True) or {}
    try:
        log = services.create_fuel_log(data)
        d = log.to_dict()
        vehicle = Vehicle.query.get(log.vehicle_id)
        if vehicle:
            d["vehicle_registration"] = vehicle.registration_number
            d["vehicle_name"] = vehicle.vehicle_name
        return jsonify(d), 201
    except ValueError as exc:
        return _error(str(exc))


@fuel_bp.delete("/<int:fuel_id>")
def delete_fuel_log(fuel_id):
    log = services.get_fuel_log(fuel_id)
    if not log:
        return _error("Fuel log not found", 404)
    services.delete_fuel_log(log)
    return jsonify({"message": "Fuel log deleted successfully"})
