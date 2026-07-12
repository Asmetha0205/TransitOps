from datetime import datetime

from app.extensions import db
from app.expenses.models import Expense, ExpenseCategory


def list_expenses(category=None, trip_id=None, search=None):
    query = Expense.query
    if category:
        query = query.filter_by(category=category)
    if trip_id:
        query = query.filter_by(trip_id=trip_id)
    if search:
        like = f"%{search.lower()}%"
        query = query.filter(db.func.lower(Expense.description).like(like))
    return query.order_by(Expense.expense_date.desc()).all()


def get_expense(expense_id):
    return Expense.query.get(expense_id)


def get_total_operational_cost():
    return db.session.query(db.func.coalesce(db.func.sum(Expense.amount), 0.0)).scalar()


def validate_expense_payload(data, partial=False):
    required = ["category", "amount", "expense_date"]
    if not partial:
        missing = [field for field in required if data.get(field) in (None, "")]
        if missing:
            raise ValueError(f"Missing required fields: {', '.join(missing)}")

    if "category" in data and data["category"] not in ExpenseCategory.ALL:
        raise ValueError("Invalid expense category")

    if "amount" in data and float(data["amount"]) <= 0:
        raise ValueError("Amount must be greater than zero")

    if "expense_date" in data:
        if isinstance(data["expense_date"], str):
            datetime.strptime(data["expense_date"], "%Y-%m-%d")
        elif not hasattr(data["expense_date"], "isoformat"):
            raise ValueError("Invalid expense date")


def create_expense(data):
    validate_expense_payload(data)
    expense = Expense(
        trip_id=data.get("trip_id"),
        category=data["category"],
        amount=float(data["amount"]),
        description=(data.get("description") or "").strip() or None,
        expense_date=datetime.strptime(data["expense_date"], "%Y-%m-%d").date()
        if isinstance(data["expense_date"], str)
        else data["expense_date"],
    )
    db.session.add(expense)
    db.session.commit()
    return expense


def update_expense(expense, data):
    validate_expense_payload(data, partial=True)
    if "trip_id" in data:
        expense.trip_id = data["trip_id"]
    if "category" in data:
        expense.category = data["category"]
    if "amount" in data:
        expense.amount = float(data["amount"])
    if "description" in data:
        expense.description = (data.get("description") or "").strip() or None
    if "expense_date" in data:
        expense.expense_date = (
            datetime.strptime(data["expense_date"], "%Y-%m-%d").date()
            if isinstance(data["expense_date"], str)
            else data["expense_date"]
        )
    db.session.commit()
    return expense


def delete_expense(expense):
    db.session.delete(expense)
    db.session.commit()
