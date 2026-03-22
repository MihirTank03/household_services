"""
HomeServe Application Factory
Initializes Flask app with extensions, blueprints, error handlers, and database seeding.
"""
from flask import Flask, render_template, jsonify
from flask_login import LoginManager
from flask_jwt_extended import JWTManager
from flask_wtf.csrf import CSRFProtect
from flask_cors import CORS
from config import config_by_name
from app.models import db, User


def create_app(config_name='development'):
    """Application factory — creates and configures the Flask app"""
    app = Flask(__name__, template_folder='templates', static_folder='static')
    app.config.from_object(config_by_name[config_name])
    
    # Force disable CSRF for API endpoints (development only)
    app.config['WTF_CSRF_CHECK_DEFAULT'] = False

    # ── Initialize Extensions ──────────────────────────────────
    db.init_app(app)
    
    # Initialize CSRF but don't enforce it - use CORS for security instead
    csrf = CSRFProtect()
    csrf.init_app(app)
    
    # Enable CORS for cross-origin requests from Next.js frontend on port 3000/3001/3002
    CORS(app, resources={
        r"/auth/*": {"origins": ["http://localhost:3000", "http://localhost:3001", "http://localhost:3002", "http://127.0.0.1:3000", "http://127.0.0.1:3001", "http://127.0.0.1:3002"]},
        r"/api/*": {"origins": ["http://localhost:3000", "http://localhost:3001", "http://localhost:3002", "http://127.0.0.1:3000", "http://127.0.0.1:3001", "http://127.0.0.1:3002"]},
    }, supports_credentials=True)

    # Flask-Login (session-based auth for templates)
    login_manager = LoginManager()
    login_manager.init_app(app)
    login_manager.login_view = 'auth.login'
    login_manager.login_message = 'Please log in to access this page.'
    login_manager.login_message_category = 'info'

    @login_manager.user_loader
    def load_user(user_id):
        return User.query.get(int(user_id))

    @login_manager.unauthorized_handler
    def unauthorized():
        """Return JSON 401 for API requests instead of redirecting to HTML login page."""
        from flask import request, redirect, url_for
        if request.path.startswith('/api/') or request.accept_mimetypes.best == 'application/json':
            return jsonify({'error': 'Authentication required', 'message': 'Please log in.'}), 401
        return redirect(url_for('auth.login', next=request.url))

    # Flask-JWT-Extended (token-based auth for API endpoints)
    jwt = JWTManager(app)

    @jwt.expired_token_loader
    def expired_token_callback(jwt_header, jwt_payload):
        return jsonify({'error': 'Token has expired', 'message': 'Please log in again.'}), 401

    @jwt.invalid_token_loader
    def invalid_token_callback(error):
        return jsonify({'error': 'Invalid token', 'message': 'Authentication required.'}), 401

    @jwt.unauthorized_loader
    def missing_token_callback(error):
        return jsonify({'error': 'Missing token', 'message': 'Authentication token is required.'}), 401

    # ── Error Handlers ─────────────────────────────────────────
    @app.errorhandler(404)
    def not_found_error(error):
        if _wants_json():
            return jsonify({'error': 'Not found'}), 404
        return render_template('errors/404.html'), 404

    @app.errorhandler(403)
    def forbidden_error(error):
        if _wants_json():
            return jsonify({'error': 'Forbidden'}), 403
        return render_template('errors/403.html'), 403

    @app.errorhandler(500)
    def internal_error(error):
        db.session.rollback()
        if _wants_json():
            return jsonify({'error': 'Internal server error'}), 500
        return render_template('errors/500.html'), 500

    # ── Security Headers ───────────────────────────────────────
    @app.after_request
    def set_security_headers(response):
        response.headers['X-Content-Type-Options'] = 'nosniff'
        response.headers['X-Frame-Options'] = 'SAMEORIGIN'
        response.headers['X-XSS-Protection'] = '1; mode=block'
        response.headers['Referrer-Policy'] = 'strict-origin-when-cross-origin'
        return response

    # ── Register Blueprints ────────────────────────────────────
    from app.routes import main_bp, auth_bp, customer_bp, professional_bp, admin_bp, api_bp
    app.register_blueprint(main_bp)
    app.register_blueprint(auth_bp)
    app.register_blueprint(customer_bp)
    app.register_blueprint(professional_bp)
    app.register_blueprint(admin_bp)
    app.register_blueprint(api_bp)

    # ── Create Database Tables ──────────────────────────
    with app.app_context():
        db.create_all()

    return app


def _wants_json():
    """Check if the client prefers JSON response"""
    from flask import request
    return (request.accept_mimetypes.best == 'application/json' or
            request.path.startswith('/api/'))



