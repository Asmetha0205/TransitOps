from flask import Blueprint, jsonify, request

from app.drivers import services

drivers_bp = Blueprint("drivers", __name__)


def _error(message, status=400):
    return jsonify({"error": message}), status


@drivers_bp.get("")
def list_drivers():
    status = request.args.get("status")
    search = request.args.get("search")
    drivers = services.list_drivers(status=status, search=search)
    return jsonify([d.to_dict() for d in drivers])


@drivers_bp.get("/<int:driver_id>")
def get_driver(driver_id):
    driver = services.get_driver(driver_id)
    if not driver:
        return _error("Driver not found", 404)
    return jsonify(driver.to_dict())


@drivers_bp.post("")
def create_driver():
    data = request.get_json(silent=True) or {}
    try:
        driver = services.create_driver(data)
        return jsonify(driver.to_dict()), 201
    except ValueError as exc:
        return _error(str(exc))


@drivers_bp.put("/<int:driver_id>")
def update_driver(driver_id):
    driver = services.get_driver(driver_id)
    if not driver:
        return _error("Driver not found", 404)
    data = request.get_json(silent=True) or {}
    try:
        driver = services.update_driver(driver, data)
        return jsonify(driver.to_dict())
    except ValueError as exc:
        return _error(str(exc))


@drivers_bp.delete("/<int:driver_id>")
def delete_driver(driver_id):
    driver = services.get_driver(driver_id)
    if not driver:
        return _error("Driver not found", 404)
    try:
        services.delete_driver(driver)
        return jsonify({"message": "Driver deleted"})
    except ValueError as exc:
        return _error(str(exc))
