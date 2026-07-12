from datetime import datetime, timezone

from app.extensions import db


class ExpenseCategory:
    TOLL = "toll"
    PARKING = "parking"
    INSURANCE = "insurance"
    MAINTENANCE = "maintenance_expense"
    MISCELLANEOUS = "miscellaneous"

    ALL = (TOLL, PARKING, INSURANCE, MAINTENANCE, MISCELLANEOUS)

    LABELS = {
        TOLL: "Toll",
        PARKING: "Parking",
        INSURANCE: "Insurance",
        MAINTENANCE: "Maintenance Expense",
        MISCELLANEOUS: "Miscellaneous",
    }


class Expense(db.Model):
    __tablename__ = "expenses"

    id = db.Column(db.Integer, primary_key=True)
    trip_id = db.Column(db.Integer, nullable=True, index=True)
    category = db.Column(db.String(50), nullable=False, index=True)
    amount = db.Column(db.Float, nullable=False)
    description = db.Column(db.String(500), nullable=True)
    expense_date = db.Column(db.Date, nullable=False)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    def to_dict(self):
        return {
            "id": self.id,
            "trip_id": self.trip_id,
            "category": self.category,
            "category_label": ExpenseCategory.LABELS.get(self.category, self.category),
            "amount": self.amount,
            "description": self.description,
            "expense_date": self.expense_date.isoformat() if self.expense_date else None,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }
