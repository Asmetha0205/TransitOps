from datetime import datetime, timezone

from app.extensions import db


class TripStatus:
    DRAFT = "draft"
    DISPATCHED = "dispatched"
    COMPLETED = "completed"
    CANCELLED = "cancelled"

    ALL = (DRAFT, DISPATCHED, COMPLETED, CANCELLED)


class Trip(db.Model):
    __tablename__ = "trips"

    id = db.Column(db.Integer, primary_key=True)
    source = db.Column(db.String(255), nullable=False)
    destination = db.Column(db.String(255), nullable=False)
    vehicle_id = db.Column(db.Integer, nullable=False, index=True)
    driver_id = db.Column(db.Integer, nullable=False, index=True)
    cargo_weight = db.Column(db.Float, nullable=False)
    planned_distance = db.Column(db.Float, nullable=False)
    status = db.Column(db.String(20), nullable=False, default=TripStatus.DRAFT, index=True)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = db.Column(
        db.DateTime,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )

    def to_dict(self):
        return {
            "id": self.id,
            "source": self.source,
            "destination": self.destination,
            "vehicle_id": self.vehicle_id,
            "driver_id": self.driver_id,
            "cargo_weight": self.cargo_weight,
            "planned_distance": self.planned_distance,
            "status": self.status,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }
