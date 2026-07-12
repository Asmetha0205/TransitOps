from flask import Blueprint, jsonify, request
from app.maintenance import services
from app.vehicles.models import Vehicle

maintenance_bp = Blueprint("maintenance", __name__)


def _error(message, status=400):
    return jsonify({"error": message}), status


@maintenance_bp.get("")
def list_maintenance():
    vehicle_id = request.args.get("vehicle_id", type=int)
    status = request.args.get("status")
    records = services.list_maintenance(vehicle_id=vehicle_id, status=status)

    result = []
    for r in records:
        d = r.to_dict()
        vehicle = Vehicle.query.get(r.vehicle_id)
        if vehicle:
            d["vehicle_registration"] = vehicle.registration_number
            d["vehicle_name"] = vehicle.vehicle_name
        else:
            d["vehicle_registration"] = "Unknown"
            d["vehicle_name"] = "Unknown"
        result.append(d)

    return jsonify(result)


@maintenance_bp.get("/<int:maintenance_id>")
def get_maintenance(maintenance_id):
    maintenance = services.get_maintenance(maintenance_id)
    if not maintenance:
        return _error("Maintenance record not found", 404)

    d = maintenance.to_dict()
    vehicle = Vehicle.query.get(maintenance.vehicle_id)
    if vehicle:
        d["vehicle_registration"] = vehicle.registration_number
        d["vehicle_name"] = vehicle.vehicle_name
    else:
        d["vehicle_registration"] = "Unknown"
        d["vehicle_name"] = "Unknown"

    return jsonify(d)


@maintenance_bp.post("")
def create_maintenance():
    data = request.get_json(silent=True) or {}
    try:
        maintenance = services.create_maintenance(data)
        d = maintenance.to_dict()
        vehicle = Vehicle.query.get(maintenance.vehicle_id)
        if vehicle:
            d["vehicle_registration"] = vehicle.registration_number
            d["vehicle_name"] = vehicle.vehicle_name
        return jsonify(d), 201
    except ValueError as exc:
        return _error(str(exc))


@maintenance_bp.post("/<int:maintenance_id>/complete")
def complete_maintenance(maintenance_id):
    try:
        maintenance = services.complete_maintenance(maintenance_id)
        d = maintenance.to_dict()
        vehicle = Vehicle.query.get(maintenance.vehicle_id)
        if vehicle:
            d["vehicle_registration"] = vehicle.registration_number
            d["vehicle_name"] = vehicle.vehicle_name
        return jsonify(d)
    except ValueError as exc:
        return _error(str(exc))


@maintenance_bp.delete("/<int:maintenance_id>")
def delete_maintenance(maintenance_id):
    maintenance = services.get_maintenance(maintenance_id)
    if not maintenance:
        return _error("Maintenance record not found", 404)
    services.delete_maintenance(maintenance)
    return jsonify({"message": "Maintenance record deleted successfully"})
