from flask import Blueprint, jsonify, request

from app.trips import services

trips_bp = Blueprint("trips", __name__)


def _error(message, status=400):
    return jsonify({"error": message}), status


@trips_bp.get("")
def list_trips():
    status = request.args.get("status")
    search = request.args.get("search")
    trips = services.list_trips(status=status, search=search)
    return jsonify([trip.to_dict() for trip in trips])


@trips_bp.get("/<int:trip_id>")
def get_trip(trip_id):
    trip = services.get_trip(trip_id)
    if not trip:
        return _error("Trip not found", 404)
    return jsonify(trip.to_dict())


@trips_bp.post("")
def create_trip():
    data = request.get_json(silent=True) or {}
    try:
        services.validate_trip_payload(data)
        trip = services.create_trip(data)
        return jsonify(trip.to_dict()), 201
    except ValueError as exc:
        return _error(str(exc))


@trips_bp.put("/<int:trip_id>")
def update_trip(trip_id):
    trip = services.get_trip(trip_id)
    if not trip:
        return _error("Trip not found", 404)

    data = request.get_json(silent=True) or {}
    try:
        services.validate_trip_payload(data, partial=True)
        trip = services.update_trip(trip, data)
        return jsonify(trip.to_dict())
    except ValueError as exc:
        return _error(str(exc))


@trips_bp.delete("/<int:trip_id>")
def delete_trip(trip_id):
    trip = services.get_trip(trip_id)
    if not trip:
        return _error("Trip not found", 404)

    try:
        services.delete_trip(trip)
        return jsonify({"message": "Trip deleted"})
    except ValueError as exc:
        return _error(str(exc))


@trips_bp.post("/<int:trip_id>/dispatch")
def dispatch_trip(trip_id):
    trip = services.get_trip(trip_id)
    if not trip:
        return _error("Trip not found", 404)

    try:
        trip = services.dispatch_trip(trip)
        return jsonify(trip.to_dict())
    except ValueError as exc:
        return _error(str(exc))


@trips_bp.post("/<int:trip_id>/complete")
def complete_trip(trip_id):
    trip = services.get_trip(trip_id)
    if not trip:
        return _error("Trip not found", 404)

    try:
        trip = services.complete_trip(trip)
        return jsonify(trip.to_dict())
    except ValueError as exc:
        return _error(str(exc))


@trips_bp.post("/<int:trip_id>/cancel")
def cancel_trip(trip_id):
    trip = services.get_trip(trip_id)
    if not trip:
        return _error("Trip not found", 404)

    try:
        trip = services.cancel_trip(trip)
        return jsonify(trip.to_dict())
    except ValueError as exc:
        return _error(str(exc))
