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

    with app.app_context():
        db.create_all()

    return app
