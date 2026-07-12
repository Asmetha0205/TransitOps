from datetime import datetime, timezone
from app.extensions import db


class MaintenanceStatus:
    IN_PROGRESS = "In Progress"
    COMPLETED = "Completed"
    ALL = (IN_PROGRESS, COMPLETED)


class Maintenance(db.Model):
    __tablename__ = "maintenance"

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    vehicle_id = db.Column(db.Integer, nullable=False, index=True)
    maintenance_type = db.Column(db.String(100), nullable=False)
    description = db.Column(db.Text, nullable=True)
    date = db.Column(db.Date, nullable=False)
    status = db.Column(db.String(50), nullable=False, default=MaintenanceStatus.IN_PROGRESS)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    def to_dict(self):
        return {
            "id": self.id,
            "vehicle_id": self.vehicle_id,
            "maintenance_type": self.maintenance_type,
            "description": self.description,
            "date": self.date.isoformat() if self.date else None,
            "status": self.status,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }
