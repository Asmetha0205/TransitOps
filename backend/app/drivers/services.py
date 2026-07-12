from datetime import date

from app.extensions import db
from app.drivers.models import Driver, DriverStatus


def list_drivers(status=None, search=None):
    query = Driver.query
    if status:
        query = query.filter_by(status=status)
    if search:
        like = f"%{search.lower()}%"
        query = query.filter(
            db.or_(
                db.func.lower(Driver.name).like(like),
                db.func.lower(Driver.license_number).like(like),
            )
        )
    return query.order_by(Driver.name.asc()).all()


def get_driver(driver_id):
    return Driver.query.get(driver_id)


def validate_driver_payload(data, partial=False, driver_id=None):
    required = [
        "name",
        "license_number",
        "license_category",
        "license_expiry_date",
        "contact_number",
        "safety_score",
        "status",
    ]
    if not partial:
        missing = [f for f in required if data.get(f) in (None, "")]
        if missing:
            raise ValueError(f"Missing required fields: {', '.join(missing)}")
    if "status" in data and data["status"] not in DriverStatus.ALL:
        raise ValueError("Invalid driver status")
    if "license_number" in data:
        existing = Driver.query.filter_by(license_number=data["license_number"]).first()
        if existing and existing.id != driver_id:
            raise ValueError("License number must be unique")
    if "safety_score" in data:
        score = float(data["safety_score"])
        if score < 0 or score > 100:
            raise ValueError("Safety score must be between 0 and 100")


def create_driver(data):
    validate_driver_payload(data)
    driver = Driver(
        name=data["name"].strip(),
        license_number=data["license_number"].strip(),
        license_category=data["license_category"].strip(),
        license_expiry_date=date.fromisoformat(data["license_expiry_date"]),
        contact_number=data["contact_number"].strip(),
        safety_score=float(data["safety_score"]),
        status=data.get("status", DriverStatus.AVAILABLE),
    )
    db.session.add(driver)
    db.session.commit()
    return driver


def update_driver(driver, data):
    validate_driver_payload(data, partial=True, driver_id=driver.id)
    if "name" in data:
        driver.name = data["name"].strip()
    if "license_number" in data:
        driver.license_number = data["license_number"].strip()
    if "license_category" in data:
        driver.license_category = data["license_category"].strip()
    if "license_expiry_date" in data:
        driver.license_expiry_date = date.fromisoformat(data["license_expiry_date"])
    if "contact_number" in data:
        driver.contact_number = data["contact_number"].strip()
    if "safety_score" in data:
        driver.safety_score = float(data["safety_score"])
    if "status" in data:
        driver.status = data["status"]
    db.session.commit()
    return driver


def delete_driver(driver):
    if driver.status == DriverStatus.ON_TRIP:
        raise ValueError("Cannot delete driver who is on a trip")
    db.session.delete(driver)
    db.session.commit()
