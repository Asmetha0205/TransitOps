import os

from flask import Flask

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

    # Register blueprints
    from app.vehicles.routes import vehicle_bp
    app.register_blueprint(vehicle_bp)

    # Debug: Print all registered routes
    with app.app_context():
        print("\n" + "="*50)
        print("REGISTERED ROUTES:")
        print("="*50)
        for rule in app.url_map.iter_rules():
            methods = ','.join(sorted(rule.methods - {'HEAD', 'OPTIONS'}))
            print(f"{rule.endpoint:30s} {methods:20s} {rule.rule}")
        print("="*50 + "\n")

    return app
