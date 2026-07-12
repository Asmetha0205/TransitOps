import os

from flask import Flask

from app.auth import auth_bp
from app.auth.models import User
from app.config import config_by_name
from app.extensions import cors, db, jwt


def create_app(config_name=None):
    """Application factory."""
    if config_name is None:
        config_name = os.getenv("FLASK_ENV", "development")

    app = Flask(__name__)
    app.config.from_object(config_by_name.get(config_name, config_by_name["default"]))

    db.init_app(app)
    jwt.init_app(app)
    cors.init_app(
        app,
        resources={r"/api/*": {"origins": app.config["CORS_ORIGINS"].split(",")}},
    )

    app.register_blueprint(auth_bp)
    _register_blueprints(app)

    with app.app_context():
        db.create_all()

    return app


def _register_blueprints(app):
    from app.drivers import drivers_bp
    from app.expenses import expenses_bp
    from app.trips import trips_bp
    from app.vehicles.routes import vehicle_bp
    from app.maintenance import maintenance_bp
    from app.fuel import fuel_bp

    app.register_blueprint(drivers_bp, url_prefix="/api/drivers")
    app.register_blueprint(trips_bp, url_prefix="/api/trips")
    app.register_blueprint(expenses_bp, url_prefix="/api/expenses")
    app.register_blueprint(vehicle_bp, url_prefix="/api/vehicles")
    app.register_blueprint(maintenance_bp, url_prefix="/api/maintenance")
    app.register_blueprint(fuel_bp, url_prefix="/api/fuel")
