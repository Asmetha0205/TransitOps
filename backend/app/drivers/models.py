from datetime import datetime, timezone

from app.extensions import db


class DriverStatus:
    AVAILABLE = "available"
    ON_TRIP = "on_trip"
    OFF_DUTY = "off_duty"
    SUSPENDED = "suspended"
    ALL = (AVAILABLE, ON_TRIP, OFF_DUTY, SUSPENDED)


class Driver(db.Model):
    __tablename__ = "drivers"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(255), nullable=False)
    license_number = db.Column(db.String(50), nullable=False, unique=True)
    license_category = db.Column(db.String(20), nullable=False)
    license_expiry_date = db.Column(db.Date, nullable=False)
    contact_number = db.Column(db.String(20), nullable=False)
    safety_score = db.Column(db.Float, nullable=False, default=100.0)
    status = db.Column(db.String(20), nullable=False, default=DriverStatus.AVAILABLE, index=True)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "license_number": self.license_number,
            "license_category": self.license_category,
            "license_expiry_date": self.license_expiry_date.isoformat(),
            "contact_number": self.contact_number,
            "safety_score": self.safety_score,
            "status": self.status,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }
