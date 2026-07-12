from flask import Blueprint, jsonify, request

from app.expenses import services
from app.expenses.models import ExpenseCategory

expenses_bp = Blueprint("expenses", __name__)


def _error(message, status=400):
    return jsonify({"error": message}), status


@expenses_bp.get("")
def list_expenses():
    category = request.args.get("category")
    trip_id = request.args.get("trip_id", type=int)
    search = request.args.get("search")
    expenses = services.list_expenses(category=category, trip_id=trip_id, search=search)
    return jsonify([expense.to_dict() for expense in expenses])


@expenses_bp.get("/summary")
def expense_summary():
    total = services.get_total_operational_cost()
    return jsonify({"total_operational_cost": float(total)})


@expenses_bp.get("/categories")
def expense_categories():
    return jsonify(
        [{"value": key, "label": ExpenseCategory.LABELS[key]} for key in ExpenseCategory.ALL]
    )


@expenses_bp.get("/<int:expense_id>")
def get_expense(expense_id):
    expense = services.get_expense(expense_id)
    if not expense:
        return _error("Expense not found", 404)
    return jsonify(expense.to_dict())


@expenses_bp.post("")
def create_expense():
    data = request.get_json(silent=True) or {}
    try:
        expense = services.create_expense(data)
        return jsonify(expense.to_dict()), 201
    except ValueError as exc:
        return _error(str(exc))


@expenses_bp.put("/<int:expense_id>")
def update_expense(expense_id):
    expense = services.get_expense(expense_id)
    if not expense:
        return _error("Expense not found", 404)

    data = request.get_json(silent=True) or {}
    try:
        expense = services.update_expense(expense, data)
        return jsonify(expense.to_dict())
    except ValueError as exc:
        return _error(str(exc))


@expenses_bp.delete("/<int:expense_id>")
def delete_expense(expense_id):
    expense = services.get_expense(expense_id)
    if not expense:
        return _error("Expense not found", 404)

    services.delete_expense(expense)
    return jsonify({"message": "Expense deleted"})
