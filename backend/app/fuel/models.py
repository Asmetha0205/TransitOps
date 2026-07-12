from datetime import datetime, timezone
from app.extensions import db


class FuelLog(db.Model):
    __tablename__ = "fuel_logs"

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    vehicle_id = db.Column(db.Integer, nullable=False, index=True)
    liters = db.Column(db.Float, nullable=False)
    cost = db.Column(db.Float, nullable=False)  # Price per liter
    date = db.Column(db.Date, nullable=False)
    odometer = db.Column(db.Integer, nullable=False)
    fuel_cost = db.Column(db.Float, nullable=False)  # Total cost (liters * cost)
    fuel_consumption = db.Column(db.Float, nullable=False, default=0.0)  # L/100km
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    def to_dict(self):
        return {
            "id": self.id,
            "vehicle_id": self.vehicle_id,
            "liters": self.liters,
            "cost": self.cost,
            "date": self.date.isoformat() if self.date else None,
            "odometer": self.odometer,
            "fuel_cost": self.fuel_cost,
            "fuel_consumption": self.fuel_consumption,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }
