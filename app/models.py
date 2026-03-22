"""
Database Models for HomeServe - Household Services Platform
Contains User, Professional, Service, Booking, Review, and Notification models.
"""
from flask_sqlalchemy import SQLAlchemy
from flask_login import UserMixin
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime

db = SQLAlchemy()


class User(UserMixin, db.Model):
    """User model for customers, professionals, and admins"""
    __tablename__ = 'users'

    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    phone = db.Column(db.String(20))
    role = db.Column(db.String(20), nullable=False, default='customer')  # customer, professional, admin
    is_active = db.Column(db.Boolean, default=True)  # For admin activate/deactivate
    otp_code = db.Column(db.String(6), nullable=True)  # OTP verification
    otp_expiry = db.Column(db.DateTime, nullable=True)
    created_at = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, nullable=False, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    professional = db.relationship('Professional', backref='user', uselist=False, cascade='all, delete-orphan')
    customer_bookings = db.relationship('Booking', foreign_keys='Booking.customer_id', backref='customer', cascade='all, delete-orphan')
    professional_bookings = db.relationship('Booking', foreign_keys='Booking.professional_id', backref='professional', cascade='all, delete-orphan')
    notifications = db.relationship('Notification', backref='user', cascade='all, delete-orphan', lazy='dynamic')
    reviews_given = db.relationship('Review', foreign_keys='Review.customer_id', backref='reviewer', cascade='all, delete-orphan')

    def set_password(self, password):
        """Hash and set the user password using bcrypt-compatible werkzeug hashing"""
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        """Verify password against stored hash"""
        return check_password_hash(self.password_hash, password)

    @property
    def unread_notifications_count(self):
        """Count of unread notifications for this user"""
        return self.notifications.filter_by(is_read=False).count()

    def __repr__(self):
        return f'<User {self.username} ({self.role})>'


class Professional(db.Model):
    """Professional model for service providers with extended profile"""
    __tablename__ = 'professionals'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    service_category = db.Column(db.String(50), nullable=False)  # electrician, plumber, etc.
    bio = db.Column(db.Text)
    address = db.Column(db.Text)  # Professional's service area address
    experience_years = db.Column(db.Integer, default=0)
    documents = db.Column(db.String(255))  # Path to uploaded proof documents
    rating = db.Column(db.Float, default=0.0)
    total_jobs = db.Column(db.Integer, default=0)
    hourly_rate = db.Column(db.Float, default=50.0)
    verified = db.Column(db.Boolean, default=False)  # Admin verification status
    created_at = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)

    # Relationships
    reviews_received = db.relationship('Review', backref='professional_profile', cascade='all, delete-orphan')

    @property
    def average_rating(self):
        """Calculate average rating from all reviews"""
        reviews = Review.query.filter_by(professional_id=self.id).all()
        if not reviews:
            return 0.0
        return round(sum(r.rating for r in reviews) / len(reviews), 1)

    def __repr__(self):
        return f'<Professional {self.service_category}>'


class Service(db.Model):
    """Service model for available household services"""
    __tablename__ = 'services'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    description = db.Column(db.Text)
    category = db.Column(db.String(50), nullable=False, index=True)
    icon = db.Column(db.String(50))  # Icon name from Font Awesome
    base_price = db.Column(db.Float, default=50.0)
    duration_minutes = db.Column(db.Integer, default=60)
    is_active = db.Column(db.Boolean, default=True)  # Soft delete support
    created_at = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)

    # Relationships
    bookings = db.relationship('Booking', backref='service', cascade='all, delete-orphan')

    def __repr__(self):
        return f'<Service {self.name}>'


class Booking(db.Model):
    """Booking model for service requests and tracking"""
    __tablename__ = 'bookings'

    id = db.Column(db.Integer, primary_key=True)
    customer_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    professional_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=True)
    service_id = db.Column(db.Integer, db.ForeignKey('services.id'), nullable=False)
    booking_date = db.Column(db.Date, nullable=False, index=True)
    booking_time = db.Column(db.Time, nullable=False)
    status = db.Column(db.String(20), default='pending', index=True)  # pending, accepted, rejected, completed, cancelled
    address = db.Column(db.Text, nullable=False)
    notes = db.Column(db.Text)
    price = db.Column(db.Float)
    # Legacy rating/review fields kept for backward compatibility
    rating = db.Column(db.Integer)  # 1-5 stars
    review = db.Column(db.Text)
    created_at = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, nullable=False, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationship to Review model
    review_detail = db.relationship('Review', backref='booking', uselist=False, cascade='all, delete-orphan')

    def __repr__(self):
        return f'<Booking {self.id} - {self.status}>'


class Review(db.Model):
    """Review model for customer feedback on completed services"""
    __tablename__ = 'reviews'

    id = db.Column(db.Integer, primary_key=True)
    booking_id = db.Column(db.Integer, db.ForeignKey('bookings.id'), nullable=False, unique=True)
    customer_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    professional_id = db.Column(db.Integer, db.ForeignKey('professionals.id'), nullable=False)
    rating = db.Column(db.Integer, nullable=False)  # 1-5 stars, validated in form
    comment = db.Column(db.Text)
    created_at = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)

    def __repr__(self):
        return f'<Review booking={self.booking_id} rating={self.rating}>'


class Notification(db.Model):
    """Notification model for real-time user alerts"""
    __tablename__ = 'notifications'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    message = db.Column(db.String(500), nullable=False)
    type = db.Column(db.String(20), default='info')  # info, success, warning, danger
    is_read = db.Column(db.Boolean, default=False)
    link = db.Column(db.String(255))  # Optional link to related page
    created_at = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)

    def __repr__(self):
        return f'<Notification {self.id} for user {self.user_id}>'
