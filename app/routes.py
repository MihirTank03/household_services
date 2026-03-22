"""
Route definitions for HomeServe application.
Organized into blueprints: main, auth, customer, professional, admin, api.
"""
from flask import Blueprint, render_template, request, redirect, url_for, jsonify, flash, abort, send_from_directory
from flask_login import login_user, logout_user, login_required, current_user
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from datetime import datetime, timedelta, date
from functools import wraps
import random
import string
import os
from werkzeug.utils import secure_filename

from app.models import db, User, Professional, Service, Booking, Review, Notification
from app.forms import (LoginForm, RegisterForm, BookingForm, ReviewForm,
                       ContactForm, ServiceForm, ProfessionalProfileForm)

# =====================================================
# BLUEPRINTS
# =====================================================
main_bp = Blueprint('main', __name__)
auth_bp = Blueprint('auth', __name__, url_prefix='/auth')
customer_bp = Blueprint('customer', __name__, url_prefix='/customer')
professional_bp = Blueprint('professional', __name__, url_prefix='/professional')
admin_bp = Blueprint('admin', __name__, url_prefix='/admin')
api_bp = Blueprint('api', __name__, url_prefix='/api')


# =====================================================
# ROLE-BASED ACCESS CONTROL DECORATOR
# =====================================================
def role_required(*roles):
    """Decorator to restrict routes to specific user roles.
    Usage: @role_required('admin') or @role_required('customer', 'admin')
    """
    def decorator(f):
        @wraps(f)
        def decorated_function(*args, **kwargs):
            if not current_user.is_authenticated:
                return redirect(url_for('auth.login'))
            if current_user.role not in roles:
                flash('You do not have permission to access this page.', 'danger')
                return redirect(url_for('main.index'))
            if not current_user.is_active:
                flash('Your account has been deactivated. Contact support.', 'danger')
                logout_user()
                return redirect(url_for('auth.login'))
            return f(*args, **kwargs)
        return decorated_function
    return decorator


def create_notification(user_id, message, notif_type='info', link=None):
    """Helper to create a notification for a user"""
    notification = Notification(
        user_id=user_id,
        message=message,
        type=notif_type,
        link=link
    )
    db.session.add(notification)
    db.session.commit()
    return notification


# =====================================================
# MAIN ROUTES (public)
# =====================================================

@main_bp.route('/')
def index():
    """Homepage with stats and featured services"""
    stats = {
        'total_users': User.query.count(),
        'total_professionals': User.query.filter_by(role='professional').count(),
        'total_bookings': Booking.query.count(),
        'completed_bookings': Booking.query.filter_by(status='completed').count(),
    }
    services = Service.query.filter_by(is_active=True).limit(6).all()
    return render_template('index.html', stats=stats, services=services)


@main_bp.route('/uploads/<path:filename>')
def uploaded_file(filename):
    """Serve uploaded files (e.g. professional resumes)"""
    return send_from_directory(os.path.join(os.getcwd(), 'uploads'), filename)


@main_bp.route('/health')
def health():
    """API health check for Next.js frontend"""
    return jsonify({
        'message': 'HomeServe Backend API',
        'status': 'running',
        'frontend': 'http://localhost:3001',
        'version': '1.0.0'
    })


@main_bp.route('/services')
def services():
    """Browse all services with optional category filter"""
    page = request.args.get('page', 1, type=int)
    category = request.args.get('category', '', type=str)

    query = Service.query.filter_by(is_active=True)
    if category:
        query = query.filter_by(category=category)

    services_paginated = query.paginate(page=page, per_page=9)
    categories = ['electrician', 'plumber', 'cleaner', 'carpenter', 'painter', 'hvac']
    return render_template('services.html',
                           services=services_paginated,
                           categories=categories,
                           selected_category=category)


@main_bp.route('/service/<int:service_id>')
def service_detail(service_id):
    """Service detail page with matching professionals"""
    service = Service.query.get_or_404(service_id)
    professionals = Professional.query.filter_by(
        service_category=service.category, verified=True
    ).limit(6).all()
    return render_template('service_detail.html', service=service, professionals=professionals)


@main_bp.route('/api/stats')
def get_stats():
    """API endpoint for dashboard statistics"""
    # Count unique cities from Booking addresses
    cities = set()
    bookings = Booking.query.with_entities(Booking.address).all()
    for (addr,) in bookings:
        if addr:
            parts = [p.strip() for p in addr.split(',')]
            if len(parts) >= 2:
                # Assuming "Street, City, Country" or "City, State"
                # Take the second to last part as city
                cities.add(parts[-2].lower())
            elif len(parts) == 1:
                cities.add(parts[0].lower())

    stats = {
        'happy_customers': User.query.filter_by(role='customer').count(),
        'services_done': Booking.query.filter_by(status='completed').count(),
        'verified_pros': Professional.query.filter_by(verified=True).count(),
        'cities_covered': max(len(cities), 1) if User.query.count() > 0 else 0,
        # Keep original fields for backward compatibility
        'total_users': User.query.filter_by(role='customer').count(),
        'total_professionals': User.query.filter_by(role='professional').count(),
        'total_bookings': Booking.query.count(),
        'completed_bookings': Booking.query.filter_by(status='completed').count(),
    }
    return jsonify(stats)



@main_bp.route('/api/admin/stats')
@jwt_required(optional=True)  # Using optional=True for demo simplicity if token not passed
def get_admin_stats():
    """API endpoint for admin dashboard statistics"""
    total_users = User.query.count()
    active_bookings = Booking.query.filter(Booking.status.in_(['pending', 'accepted', 'confirmed'])).count()
    completed_bookings = Booking.query.filter_by(status='completed').all()
    
    # Revenue = 20% commission on total price of completed bookings
    total_revenue = sum((b.price or 0) * 0.20 for b in completed_bookings)
    
    total_finished = Booking.query.filter(Booking.status.in_(['completed', 'cancelled'])).count()
    completion_rate = (len(completed_bookings) / total_finished * 100) if total_finished > 0 else 100.0
    
    return jsonify({
        'total_users': total_users,
        'active_bookings': active_bookings,
        'revenue': round(total_revenue, 2),
        'completion_rate': round(completion_rate, 1)
    })


@main_bp.route('/api/professional/stats')
@jwt_required(optional=True)
def get_professional_stats():
    """API endpoint for professional dashboard statistics"""
    # In a real app, we'd use get_jwt_identity()
    # For this task, we'll try to find the first professional if identity is missing (demo mode)
    user_id_str = get_jwt_identity()
    if user_id_str:
        user_id = int(user_id_str)
    else:
        # Fallback to the first professional in the DB for the demo if no token
        prof_user = User.query.filter_by(role='professional').first()
        user_id = prof_user.id if prof_user else 1

    prof = Professional.query.filter_by(user_id=user_id).first()
    if not prof:
        return jsonify({'error': 'Professional not found'}), 404

    upcoming_jobs = Booking.query.filter(
        Booking.professional_id == user_id,
        Booking.status.in_(['accepted', 'confirmed'])
    ).count()

    completed_bookings = Booking.query.filter_by(professional_id=user_id, status='completed').all()
    
    # Professional Earnings = 80% of total price
    monthly_earnings = sum((b.price or 0) * 0.80 for b in completed_bookings)
    
    total_finished = Booking.query.filter(
        Booking.professional_id == user_id,
        Booking.status.in_(['completed', 'cancelled'])
    ).count()
    completion_rate = (len(completed_bookings) / total_finished * 100) if total_finished > 0 else 100.0

    return jsonify({
        'upcoming_jobs': upcoming_jobs,
        'avg_rating': prof.rating,
        'monthly_earnings': round(monthly_earnings, 2),
        'completion_rate': round(completion_rate, 1),
        'total_reviews': Review.query.filter_by(professional_id=prof.id).count(),
        'service_category': prof.service_category,
        'is_verified': prof.verified
    })


@main_bp.route('/api/professional/bookings')
@login_required
def get_professional_bookings():
    """API endpoint to get active bookings for the logged-in professional"""
    if current_user.role != 'professional':
        return jsonify({'error': 'Unauthorized'}), 403

    bookings = Booking.query.filter(
        Booking.professional_id == current_user.id,
        Booking.status.in_(['accepted', 'confirmed'])
    ).order_by(Booking.booking_date.asc()).all()

    result = []
    for b in bookings:
        svc = Service.query.get(b.service_id)
        customer = User.query.get(b.customer_id)
        result.append({
            'id': b.id,
            'service_name': svc.name if svc else 'Unknown',
            'customer_name': customer.username if customer else 'Unknown',
            'date': b.booking_date.strftime('%b %d, %Y'),
            'time': b.booking_time.strftime('%I:%M %p') if b.booking_time else '',
            'address': b.address,
            'status': b.status,
            'price': float(b.price or 0),
        })
    return jsonify(result)


@main_bp.route('/api/service/<int:service_id>')
def get_service_detail(service_id):
    """API endpoint for service details with professionals"""
    service = Service.query.get_or_404(service_id)
    professionals = Professional.query.filter_by(
        service_category=service.category, verified=True
    ).limit(6).all()
    
    service_data = {
        'id': service.id,
        'name': service.name,
        'category': service.category,
        'base_price': service.base_price,
        'duration_minutes': service.duration_minutes,
        'is_active': service.is_active,
        'professionals': [
            {'id': p.id, 'user_id': p.user_id, 'rating': p.rating, 'hourly_rate': p.hourly_rate}
            for p in professionals
        ]
    }
    return jsonify(service_data)


@main_bp.route('/contact', methods=['GET', 'POST'])
def contact():
    """Contact form page"""
    form = ContactForm()
    if form.validate_on_submit():
        flash('Thank you for contacting us! We will get back to you soon.', 'success')
        return redirect(url_for('main.index'))
    return render_template('contact.html', form=form)


# =====================================================
# AUTHENTICATION ROUTES
# =====================================================

@auth_bp.route('/login', methods=['GET', 'POST'])
def login():
    """User login — renders HTML form for browser, JSON for API clients"""
    if current_user.is_authenticated:
        # Redirect authenticated users to their dashboard
        if current_user.role == 'admin':
            return redirect(url_for('admin.dashboard'))
        elif current_user.role == 'professional':
            return redirect(url_for('professional.dashboard'))
        else:
            return redirect(url_for('customer.dashboard'))

    form = LoginForm()
    if form.validate_on_submit():
        user = User.query.filter_by(email=form.email.data).first()
        if user is None or not user.check_password(form.password.data):
            flash('Invalid email or password.', 'danger')
            return render_template('auth/login.html', form=form)
        
        # Verify role matches selection
        if user.role != form.role.data:
            flash(f'Total mismatch: This account is registered as a {user.role}. Please select the correct role.', 'warning')
            return render_template('auth/login.html', form=form)
        if not user.is_active:
            flash('Your account has been deactivated. Please contact support.', 'danger')
            return render_template('auth/login.html', form=form)
        login_user(user, remember=form.remember_me.data)
        flash(f'Welcome back, {user.username}!', 'success')
        # Redirect to appropriate dashboard based on role
        if user.role == 'admin':
            return redirect(url_for('admin.dashboard'))
        elif user.role == 'professional':
            return redirect(url_for('professional.dashboard'))
        else:
            return redirect(url_for('customer.dashboard'))
    return render_template('auth/login.html', form=form)


@auth_bp.route('/register', methods=['GET', 'POST'])
def register():
    """User registration — renders HTML form for browser"""
    if current_user.is_authenticated:
        return redirect(url_for('main.index'))

    form = RegisterForm()
    if form.validate_on_submit():
        # Check if email already exists
        if User.query.filter_by(email=form.email.data).first():
            flash('Email already registered. Please use a different email.', 'danger')
            return render_template('auth/register.html', form=form)

        role = form.role.data
        service_category = form.service_category.data or 'electrician'

        user = User(
            username=form.username.data,
            email=form.email.data,
            phone=form.phone.data,
            role=role,
            is_active=True
        )
        user.set_password(form.password.data)

        # Generate OTP stub
        otp = ''.join(random.choices(string.digits, k=6))
        user.otp_code = otp
        user.otp_expiry = datetime.utcnow() + timedelta(minutes=10)

        db.session.add(user)
        db.session.flush()

        if role == 'professional':
            professional = Professional(
                user_id=user.id,
                service_category=service_category,
                verified=False
            )
            db.session.add(professional)
            
            # Notify all admins about new professional registration
            admins = User.query.filter_by(role='admin').all()
            for admin in admins:
                create_notification(
                    admin.id,
                    f'New professional registration: {user.username} ({service_category}). Verification required.',
                    'warning',
                    '/admin/professionals'
                )

        db.session.commit()

        create_notification(
            user.id,
            f'Welcome to HomeServe, {user.username}! Your account has been created.',
            'success'
        )

        login_user(user)
        flash(f'Account created! Welcome to HomeServe, {user.username}!', 'success')

        if role == 'admin':
            return redirect(url_for('admin.dashboard'))
        elif role == 'professional':
            return redirect(url_for('professional.dashboard'))
        else:
            return redirect(url_for('customer.dashboard'))

    return render_template('auth/register.html', form=form)


@auth_bp.route('/logout')
@login_required
def logout():
    """Logout user and clear session"""
    logout_user()
    flash('You have been logged out.', 'info')
    return redirect(url_for('main.index'))


@auth_bp.route('/api/login', methods=['POST'])
def api_login():
    """JSON API login endpoint for Next.js frontend"""
    email = (request.get_json() or {}).get('email') or request.form.get('email')
    password = (request.get_json() or {}).get('password') or request.form.get('password')
    remember_me = (request.get_json() or {}).get('remember_me', False)

    if not email or not password:
        return jsonify({'error': 'Email and password are required.'}), 400

    user = User.query.filter_by(email=email).first()
    if user is None or not user.check_password(password):
        return jsonify({'error': 'Invalid email or password.'}), 401
    if not user.is_active:
        return jsonify({'error': 'Your account has been deactivated. Please contact support.'}), 403

    login_user(user, remember=remember_me)
    access_token = create_access_token(identity=str(user.id))
    return jsonify({
        'message': 'Login successful',
        'role': user.role,
        'token': access_token,
        'user': {'id': user.id, 'email': user.email, 'username': user.username, 'role': user.role}
    }), 200


@auth_bp.route('/api/register', methods=['POST'])
def api_register():
    """Registration endpoint supporting JSON and Multipart/Form-data"""
    if request.is_json:
        data = request.get_json() or {}
    else:
        data = request.form.to_dict()
    
    username = data.get('username')
    email = data.get('email')
    password = data.get('password')
    phone = data.get('phone')
    role = data.get('role', 'customer')
    service_category = data.get('service_category', 'electrician')

    if not all([username, email, password, phone]):
        return jsonify({'error': 'Username, email, password, and phone are required.'}), 400
    if User.query.filter_by(email=email).first():
        return jsonify({'error': 'Email already registered'}), 400

    user = User(username=username, email=email, phone=phone, role=role, is_active=True)
    user.set_password(password)
    otp = ''.join(random.choices(string.digits, k=6))
    user.otp_code = otp
    user.otp_expiry = datetime.utcnow() + timedelta(minutes=10)
    db.session.add(user)
    db.session.flush()
    if role == 'professional':
        resume_file = request.files.get('resume')
        if not resume_file:
            db.session.rollback()
            return jsonify({'error': 'Professional registration requires a resume upload.'}), 400
            
        filename = secure_filename(f"{username}_resume_{resume_file.filename}")
        upload_path = os.path.join('uploads', 'resumes', filename)
        os.makedirs(os.path.dirname(upload_path), exist_ok=True)
        resume_file.save(upload_path)
        
        db.session.add(Professional(user_id=user.id, service_category=service_category, verified=False, documents=upload_path))
        
        # Notify all admins about new professional registration
        admins = User.query.filter_by(role='admin').all()
        for admin in admins:
            create_notification(
                admin.id,
                f'New professional registration: {user.username} ({service_category}). Verification required.',
                'warning',
                '/admin/professionals'
            )
            
    db.session.commit()
    create_notification(user.id, f'Welcome to HomeServe, {user.username}! Your account is pending admin verification.', 'success')
    login_user(user)
    access_token = create_access_token(identity=str(user.id))
    return jsonify({
        'message': 'Account created successfully',
        'token': access_token,
        'user': {'id': user.id, 'email': user.email, 'username': user.username, 'role': user.role}
    }), 201


# =====================================================
# CUSTOMER ROUTES
# =====================================================

@customer_bp.route('/dashboard')
@login_required
@role_required('customer')
def dashboard():
    """Customer dashboard with booking stats and chart data"""
    page = request.args.get('page', 1, type=int)
    status_filter = request.args.get('status', '', type=str)

    query = Booking.query.filter_by(customer_id=current_user.id)
    if status_filter:
        query = query.filter_by(status=status_filter)
    bookings = query.order_by(Booking.created_at.desc()).paginate(page=page, per_page=10)

    services = Service.query.filter_by(is_active=True).all()

    total = Booking.query.filter_by(customer_id=current_user.id).count()
    completed = Booking.query.filter_by(customer_id=current_user.id, status='completed').count()
    pending = Booking.query.filter_by(customer_id=current_user.id, status='pending').count()
    accepted = Booking.query.filter_by(customer_id=current_user.id, status='accepted').count()
    cancelled = Booking.query.filter_by(customer_id=current_user.id, status='cancelled').count()

    stats = {
        'total_bookings': total,
        'completed_bookings': completed,
        'pending_bookings': pending,
        'accepted_bookings': accepted,
        'cancelled_bookings': cancelled,
    }

    # Chart data for ChartJS
    chart_data = {
        'labels': ['Pending', 'Accepted', 'Completed', 'Cancelled'],
        'values': [int(pending), int(accepted), int(completed), int(cancelled)],
    }

    notifications = Notification.query.filter_by(
        user_id=current_user.id
    ).order_by(Notification.created_at.desc()).limit(5).all()

    return render_template('customer/dashboard.html',
                           bookings=bookings, services=services, stats=stats,
                           chart_data=chart_data, notifications=notifications,
                           status_filter=status_filter)


@customer_bp.route('/book', methods=['GET', 'POST'])
@login_required
@role_required('customer')
def book_service():
    """Book a new service (restricted to customers only)"""
    if current_user.role != 'customer':
        flash('Only customers are allowed to book services.', 'danger')
        return redirect(url_for('main.index'))

    form = BookingForm()
    form.service_id.choices = [(s.id, f'{s.name} - ${s.base_price}/hr') for s in Service.query.filter_by(is_active=True).all()]

    if form.validate_on_submit():
        service = Service.query.get(form.service_id.data)
        booking = Booking(
            customer_id=current_user.id,
            service_id=form.service_id.data,
            booking_date=datetime.strptime(form.booking_date.data, '%Y-%m-%d').date(),
            booking_time=datetime.strptime(form.booking_time.data, '%H:%M').time(),
            address=form.address.data,
            notes=form.notes.data,
            price=service.base_price,
            status='pending'
        )

        db.session.add(booking)
        db.session.commit()

        # Broadcast to all professionals in this category
        professionals = Professional.query.filter_by(service_category=service.category, verified=True).all()
        for prof in professionals:
            create_notification(
                prof.user_id,
                f'New {service.category} job available! Booking #{booking.id} - {service.name}',
                'info',
                url_for('professional.dashboard')
            )

        # Notify customer
        create_notification(
            current_user.id,
            f'Booking #{booking.id} for {service.name} created successfully! Professionals are being notified.',
            'success',
            url_for('customer.dashboard')
        )

        flash('Booking created successfully! Multiple professionals have been notified.', 'success')
        return redirect(url_for('customer.dashboard'))

    return render_template('customer/book_service.html', form=form)


@customer_bp.route('/booking/<int:booking_id>/cancel', methods=['POST'])
@login_required
@role_required('customer')
def cancel_booking(booking_id):
    """Cancel a booking with potential cancellation fee"""
    booking = Booking.query.get_or_404(booking_id)
    if booking.customer_id != current_user.id:
        abort(403)

    if booking.status not in ('pending', 'accepted'):
        flash('This booking cannot be cancelled.', 'warning')
        return redirect(url_for('customer.dashboard'))

    old_status = booking.status
    booking.status = 'cancelled'
    
    message = 'Booking cancelled.'
    
    # Extra charges apply for confirmed (accepted) services
    if old_status == 'accepted':
        cancellation_fee = 20.0
        booking.price = (booking.price or 0) + cancellation_fee
        message = f'Booking #{booking.id} has been cancelled. A ${cancellation_fee} cancellation fee has been applied.'
        
        # Notify professional
        if booking.professional_id:
            create_notification(
                booking.professional_id,
                f'Booking #{booking.id} (confirmed) was cancelled by the customer. Compensation has been applied.',
                'warning',
                url_for('professional.dashboard')
            )

    db.session.commit()

    create_notification(
        current_user.id,
        message,
        'info'
    )

    flash(message, 'info')
    return redirect(url_for('customer.dashboard'))


@customer_bp.route('/booking/<int:booking_id>/review', methods=['GET', 'POST'])
@login_required
@role_required('customer')
def review_booking(booking_id):
    """Submit a review for a completed booking"""
    booking = Booking.query.get_or_404(booking_id)
    if booking.customer_id != current_user.id:
        abort(403)

    if booking.status != 'completed':
        flash('You can only review completed bookings.', 'warning')
        return redirect(url_for('customer.dashboard'))

    form = ReviewForm()
    if form.validate_on_submit():
        # Save to booking legacy fields
        booking.rating = form.rating.data
        booking.review = form.review.data

        # Also create Review model entry
        if booking.professional_id:
            prof = Professional.query.filter_by(user_id=booking.professional_id).first()
            if prof:
                review = Review(
                    booking_id=booking.id,
                    customer_id=current_user.id,
                    professional_id=prof.id,
                    rating=form.rating.data,
                    comment=form.review.data
                )
                db.session.add(review)

                # Update professional stats
                prof.total_jobs = Booking.query.filter_by(
                    professional_id=booking.professional_id, status='completed'
                ).count()
                reviews = Review.query.filter_by(professional_id=prof.id).all()
                if reviews:
                    prof.rating = round(sum(r.rating for r in reviews) / len(reviews), 1)

                # Notify professional about the review
                create_notification(
                    booking.professional_id,
                    f'You received a {form.rating.data}-star review for booking #{booking.id}!',
                    'info'
                )

        db.session.commit()
        flash('Review submitted! Thank you for your feedback.', 'success')
        return redirect(url_for('customer.dashboard'))

    return render_template('customer/review_booking.html', booking=booking, form=form)


@customer_bp.route('/search')
@login_required
@role_required('customer')
def search_services():
    """Search services with filters (location, category, rating, price range)"""
    category = request.args.get('category', '', type=str)
    min_price = request.args.get('min_price', 0, type=float)
    max_price = request.args.get('max_price', 10000, type=float)
    location = request.args.get('location', '', type=str)

    query = Service.query.filter_by(is_active=True)
    if category:
        query = query.filter_by(category=category)
    if min_price > 0:
        query = query.filter(Service.base_price >= min_price)
    if max_price < 10000:
        query = query.filter(Service.base_price <= max_price)

    services = query.all()

    # Get professionals for each service category with optional location filter
    professionals = []
    if category:
        prof_query = Professional.query.filter_by(service_category=category, verified=True)
        if location:
            prof_query = prof_query.filter(Professional.address.ilike(f'%{location}%'))
        professionals = prof_query.all()

    categories = ['electrician', 'plumber', 'cleaner', 'carpenter', 'painter', 'hvac']

    return render_template('customer/search.html',
                           services=services, professionals=professionals,
                           categories=categories, filters={
                               'category': category,
                               'min_price': min_price,
                               'max_price': max_price,
                               'location': location,
                           })


@customer_bp.route('/notifications')
@login_required
@role_required('customer')
def notifications():
    """View all notifications"""
    page = request.args.get('page', 1, type=int)
    notifs = Notification.query.filter_by(user_id=current_user.id).order_by(
        Notification.created_at.desc()
    ).paginate(page=page, per_page=20)

    # Mark displayed notifications as read
    Notification.query.filter_by(user_id=current_user.id, is_read=False).update({'is_read': True})
    db.session.commit()

    return render_template('customer/notifications.html', notifications=notifs)


# =====================================================
# PROFESSIONAL ROUTES
# =====================================================

@professional_bp.route('/dashboard')
@login_required
@role_required('professional')
def dashboard():
    """Professional dashboard with today's schedule and pending requests"""
    today = datetime.now().date()
    prof = Professional.query.filter_by(user_id=current_user.id).first()

    pending_requests = Booking.query.filter_by(professional_id=None, status='pending').join(
        Service
    ).filter(Service.category == prof.service_category if prof else '').all()

    today_bookings = Booking.query.filter(
        Booking.professional_id == current_user.id,
        Booking.booking_date == today,
        Booking.status.in_(['accepted', 'pending'])
    ).all()

    completed_bookings = Booking.query.filter_by(
        professional_id=current_user.id, status='completed'
    ).all()

    total_earnings = sum(b.price for b in completed_bookings if b.price)

    # Calculate average rating
    reviews = []
    if prof:
        reviews = Review.query.filter_by(professional_id=prof.id).all()
    avg_rating = round(sum(r.rating for r in reviews) / len(reviews), 1) if reviews else 0.0

    stats = {
        'pending_requests': len(pending_requests),
        'today_bookings': len(today_bookings),
        'total_completed': len(completed_bookings),
        'total_earnings': total_earnings,
        'avg_rating': avg_rating,
        'total_reviews': len(reviews),
    }

    notifications = Notification.query.filter_by(
        user_id=current_user.id
    ).order_by(Notification.created_at.desc()).limit(5).all()

    return render_template('professional/dashboard.html',
                           pending_requests=pending_requests,
                           today_bookings=today_bookings,
                           stats=stats, professional=prof,
                           notifications=notifications)


@professional_bp.route('/booking/<int:booking_id>/accept', methods=['POST'])
@login_required
@role_required('professional')
def accept_booking(booking_id):
    """Accept a pending booking request (requires verification)"""
    # Check if professional is verified
    prof = Professional.query.filter_by(user_id=current_user.id).first()
    if not prof or not prof.verified:
        flash('Your account is pending verification. Please wait for admin approval before accepting jobs.', 'warning')
        return redirect(url_for('professional.dashboard'))

    booking = Booking.query.get_or_404(booking_id)
    if booking.status != 'pending':
        flash('This booking is no longer available.', 'warning')
        return redirect(url_for('professional.dashboard'))

    booking.professional_id = current_user.id
    booking.status = 'accepted'
    db.session.commit()

    # Notify customer
    create_notification(
        booking.customer_id,
        f'Your booking #{booking.id} has been accepted by {current_user.username}!',
        'success',
        url_for('customer.dashboard')
    )

    flash('Booking accepted!', 'success')
    return redirect(url_for('professional.dashboard'))


@professional_bp.route('/booking/<int:booking_id>/reject', methods=['POST'])
@login_required
@role_required('professional')
def reject_booking(booking_id):
    """Reject a pending booking request"""
    booking = Booking.query.get_or_404(booking_id)
    if booking.status != 'pending':
        flash('This booking is no longer available.', 'warning')
        return redirect(url_for('professional.dashboard'))

    # Don't assign this professional, just keep it pending for others
    # Or if specifically assigned, reject it
    if booking.professional_id == current_user.id:
        booking.status = 'rejected'
        db.session.commit()

        create_notification(
            booking.customer_id,
            f'Your booking #{booking.id} was declined. We\'ll find another professional.',
            'warning'
        )

    flash('Booking request declined.', 'info')
    return redirect(url_for('professional.dashboard'))


@professional_bp.route('/booking/<int:booking_id>/complete', methods=['POST'])
@login_required
@role_required('professional')
def complete_booking(booking_id):
    """Mark a booking as completed"""
    booking = Booking.query.get_or_404(booking_id)
    if booking.professional_id != current_user.id:
        abort(403)

    booking.status = 'completed'
    db.session.commit()

    # Notify customer to leave a review
    create_notification(
        booking.customer_id,
        f'Booking #{booking.id} has been completed! Please leave a review.',
        'success',
        url_for('customer.review_booking', booking_id=booking.id)
    )

    flash('Booking marked as complete!', 'success')
    return redirect(url_for('professional.dashboard'))


@professional_bp.route('/earnings')
@login_required
@role_required('professional')
def earnings():
    """Professional earnings page with monthly breakdown"""
    bookings = Booking.query.filter_by(
        professional_id=current_user.id, status='completed'
    ).order_by(Booking.updated_at.desc()).all()

    total_earnings = sum(b.price for b in bookings if b.price)
    monthly_earnings = {}

    for booking in bookings:
        month = booking.updated_at.strftime('%B %Y')
        monthly_earnings[month] = monthly_earnings.get(month, 0) + (booking.price or 0)

    # Chart data for ChartJS
    sorted_months = sorted(monthly_earnings.keys())
    chart_labels = sorted_months[-12:]  # Last 12 months
    chart_values = [monthly_earnings[m] for m in chart_labels]

    return render_template('professional/earnings.html',
                           total_earnings=total_earnings,
                           monthly_earnings=monthly_earnings,
                           bookings=bookings,
                           chart_labels=chart_labels,
                           chart_values=chart_values)


@professional_bp.route('/profile', methods=['GET', 'POST'])
@login_required
@role_required('professional')
def profile():
    """Professional profile view and update"""
    prof = Professional.query.filter_by(user_id=current_user.id).first_or_404()
    form = ProfessionalProfileForm(obj=prof)

    if form.validate_on_submit():
        prof.bio = form.bio.data
        prof.address = form.address.data
        prof.experience_years = form.experience_years.data
        prof.hourly_rate = form.hourly_rate.data
        prof.service_category = form.service_category.data
        db.session.commit()
        flash('Profile updated successfully!', 'success')
        return redirect(url_for('professional.profile'))

    return render_template('professional/profile.html', form=form, professional=prof)


# =====================================================
# ADMIN ROUTES
# =====================================================

@admin_bp.route('/dashboard')
@login_required
@role_required('admin')
def dashboard():
    """Admin dashboard with comprehensive metrics"""
    total_revenue = sum(b.price for b in Booking.query.filter_by(status='completed').all() if b.price)

    stats = {
        'total_users': User.query.count(),
        'total_customers': User.query.filter_by(role='customer').count(),
        'total_professionals': User.query.filter_by(role='professional').count(),
        'total_bookings': Booking.query.count(),
        'completed_bookings': Booking.query.filter_by(status='completed').count(),
        'pending_bookings': Booking.query.filter_by(status='pending').count(),
        'accepted_bookings': Booking.query.filter_by(status='accepted').count(),
        'cancelled_bookings': Booking.query.filter_by(status='cancelled').count(),
        'total_revenue': total_revenue,
        'total_services': Service.query.count(),
    }

    recent_bookings = Booking.query.order_by(Booking.created_at.desc()).limit(10).all()
    services = Service.query.all()
    users = User.query.order_by(User.created_at.desc()).all()
    professionals = Professional.query.all()

    # Top professionals by rating
    top_professionals = Professional.query.order_by(Professional.rating.desc()).limit(5).all()

    # Chart data — bookings by status
    chart_status = {
        'labels': ['Pending', 'Accepted', 'Completed', 'Cancelled'],
        'values': [int(stats['pending_bookings']), int(stats['accepted_bookings']),
                   int(stats['completed_bookings']), int(stats['cancelled_bookings'])],
    }

    # DEBUG: Print admin chart data
    print(f"DEBUG: admin chart_status = {chart_status}")

    # Chart data — service usage count
    service_usage = {}
    for service in services:
        count = Booking.query.filter_by(service_id=service.id).count()
        service_usage[service.name] = int(count)
    chart_services = {
        'labels': list(service_usage.keys()),
        'values': list(service_usage.values()),
    }

    # Monthly revenue chart data
    monthly_revenue = {}
    completed = Booking.query.filter_by(status='completed').all()
    for b in completed:
        month = b.updated_at.strftime('%b %Y')
        monthly_revenue[month] = monthly_revenue.get(month, 0) + (b.price or 0)
    
    sorted_months = sorted(monthly_revenue.keys())
    chart_revenue = {
        'labels': sorted_months[-12:],
        'values': [monthly_revenue[m] for m in sorted_months[-12:]],
    }

    return render_template('admin/dashboard.html',
                           stats=stats, recent_bookings=recent_bookings,
                           services=services, users=users,
                           professionals=professionals,
                           top_professionals=top_professionals,
                           chart_status=chart_status,
                           chart_services=chart_services,
                           chart_revenue=chart_revenue)


@admin_bp.route('/service/add', methods=['POST'])
@login_required
@role_required('admin')
def add_service():
    """Add a new service"""
    form = ServiceForm()
    if form.validate_on_submit():
        service = Service(
            name=form.name.data,
            description=form.description.data,
            category=form.category.data,
            icon=form.icon.data or 'fa-wrench',
            base_price=form.base_price.data,
            duration_minutes=form.duration_minutes.data,
            is_active=True,
        )
        db.session.add(service)
        db.session.commit()
        flash(f'Service "{service.name}" added successfully!', 'success')
    else:
        for field, errors in form.errors.items():
            for error in errors:
                flash(f'{field}: {error}', 'danger')
    return redirect(url_for('admin.dashboard'))


@admin_bp.route('/service/<int:service_id>/update', methods=['POST'])
@login_required
@role_required('admin')
def update_service(service_id):
    """Update an existing service"""
    service = Service.query.get_or_404(service_id)
    service.name = request.form.get('name', service.name)
    service.description = request.form.get('description', service.description)
    service.category = request.form.get('category', service.category)
    service.base_price = float(request.form.get('base_price', service.base_price))
    service.duration_minutes = int(request.form.get('duration_minutes', service.duration_minutes))
    db.session.commit()
    flash(f'Service "{service.name}" updated!', 'success')
    return redirect(url_for('admin.dashboard'))


@admin_bp.route('/service/<int:service_id>/delete', methods=['POST'])
@login_required
@role_required('admin')
def delete_service(service_id):
    """Soft-delete a service (deactivate)"""
    service = Service.query.get_or_404(service_id)
    service.is_active = False
    db.session.commit()
    flash(f'Service "{service.name}" has been deactivated.', 'info')
    return redirect(url_for('admin.dashboard'))


@admin_bp.route('/user/<int:user_id>/toggle-active', methods=['POST'])
@login_required
@role_required('admin')
def toggle_user_active(user_id):
    """Activate or deactivate a user account"""
    user = User.query.get_or_404(user_id)
    if user.role == 'admin':
        flash('Cannot deactivate admin accounts.', 'warning')
        return redirect(url_for('admin.dashboard'))

    user.is_active = not user.is_active
    db.session.commit()

    status = 'activated' if user.is_active else 'deactivated'
    flash(f'User "{user.username}" has been {status}.', 'success')
    return redirect(url_for('admin.dashboard'))


@admin_bp.route('/professional/<int:prof_id>/verify', methods=['POST'])
@login_required
@role_required('admin')
def verify_professional(prof_id):
    """Verify a professional's account"""
    prof = Professional.query.get_or_404(prof_id)
    prof.verified = not prof.verified
    db.session.commit()

    status = 'verified' if prof.verified else 'unverified'
    flash(f'Professional has been {status}.', 'success')

    create_notification(
        prof.user_id,
        f'Your professional account has been {status} by admin.',
        'success' if prof.verified else 'warning'
    )
    return redirect(url_for('admin.dashboard'))


@admin_bp.route('/analytics')
@login_required
@role_required('admin')
def analytics():
    """Dedicated analytics page with detailed charts"""
    # Bookings by service category
    categories = ['electrician', 'plumber', 'cleaner', 'carpenter', 'painter', 'hvac']
    category_bookings = {}
    for cat in categories:
        count = Booking.query.join(Service).filter(Service.category == cat).count()
        category_bookings[cat.capitalize()] = count

    # Monthly new users
    monthly_users = {}
    users = User.query.all()
    for u in users:
        month = u.created_at.strftime('%b %Y')
        monthly_users[month] = monthly_users.get(month, 0) + 1

    # Monthly revenue
    monthly_revenue = {}
    completed = Booking.query.filter_by(status='completed').all()
    for b in completed:
        month = b.updated_at.strftime('%b %Y')
        monthly_revenue[month] = monthly_revenue.get(month, 0) + (b.price or 0)

    # Top professionals
    top_profs = Professional.query.order_by(Professional.rating.desc()).limit(10).all()

    return render_template('admin/analytics.html',
                           category_bookings=category_bookings,
                           monthly_users=monthly_users,
                           monthly_revenue=monthly_revenue,
                           top_professionals=top_profs)


# =====================================================
# API ROUTES (JSON endpoints for ChartJS / AJAX)
# =====================================================

@api_bp.route('/stats/customer')
@login_required
def customer_stats():
    """JSON stats for customer dashboard charts"""
    if current_user.role != 'customer':
        return jsonify({'error': 'Unauthorized'}), 403

    total = Booking.query.filter_by(customer_id=current_user.id).count()
    completed = Booking.query.filter_by(customer_id=current_user.id, status='completed').count()
    pending = Booking.query.filter_by(customer_id=current_user.id, status='pending').count()
    accepted = Booking.query.filter_by(customer_id=current_user.id, status='accepted').count()
    cancelled = Booking.query.filter_by(customer_id=current_user.id, status='cancelled').count()

    return jsonify({
        'total': total, 'completed': completed,
        'pending': pending, 'accepted': accepted,
        'cancelled': cancelled,
    })


@api_bp.route('/stats/admin')
@login_required
def admin_stats():
    """JSON stats for admin dashboard charts"""
    if current_user.role != 'admin':
        return jsonify({'error': 'Unauthorized'}), 403

    return jsonify({
        'total_users': User.query.count(),
        'total_bookings': Booking.query.count(),
        'completed_bookings': Booking.query.filter_by(status='completed').count(),
        'pending_bookings': Booking.query.filter_by(status='pending').count(),
        'total_revenue': sum(b.price for b in Booking.query.filter_by(status='completed').all() if b.price),
    })


@api_bp.route('/profile', methods=['GET'])
@login_required
def api_get_profile():
    """Get current user's profile details (API)"""
    user = current_user
    result = {
        'id': user.id,
        'username': user.username,
        'email': user.email,
        'phone': user.phone,
        'role': user.role,
        'created_at': user.created_at.strftime('%Y-%m-%d %H:%M:%S')
    }
    
    if user.role == 'professional':
        prof = Professional.query.filter_by(user_id=user.id).first()
        if prof:
            result.update({
                'service_category': prof.service_category,
                'bio': prof.bio,
                'address': prof.address,
                'experience_years': prof.experience_years,
                'rating': prof.rating,
                'total_jobs': prof.total_jobs,
                'hourly_rate': prof.hourly_rate,
                'is_verified': prof.verified,
                'documents': prof.documents
            })
            
    return jsonify(result)


@api_bp.route('/stats/professional')
@login_required
def professional_stats():
    """JSON earnings data for professional charts"""
    if current_user.role != 'professional':
        return jsonify({'error': 'Unauthorized'}), 403

    bookings = Booking.query.filter_by(
        professional_id=current_user.id, status='completed'
    ).all()

    prof = Professional.query.filter_by(user_id=current_user.id).first()
    
    # Upcoming jobs (next 7 days)
    import datetime as dt
    seven_days_later = dt.date.today() + dt.timedelta(days=7)
    upcoming_jobs = Booking.query.filter(
        Booking.professional_id == current_user.id,
        Booking.status.in_(['pending', 'accepted', 'confirmed']),
        Booking.booking_date >= dt.date.today(),
        Booking.booking_date <= seven_days_later
    ).count()

    # Completion rate
    total_processed = Booking.query.filter(
        Booking.professional_id == current_user.id,
        Booking.status.in_(['completed', 'rejected', 'cancelled'])
    ).count()
    completed_count = Booking.query.filter_by(
        professional_id=current_user.id, status='completed'
    ).count()
    completion_rate = (completed_count / total_processed * 100) if total_processed > 0 else 100

    monthly = {}
    for b in bookings:
        month = b.updated_at.strftime('%B %Y')
        monthly[month] = monthly.get(month, 0) + (b.price or 0)

    return jsonify({
        'total_earnings': sum(b.price for b in bookings if b.price),
        'total_jobs': len(bookings),
        'monthly_earnings': sum(b.price for b in bookings if b.price and b.updated_at.month == dt.datetime.utcnow().month),
        'upcoming_jobs': upcoming_jobs,
        'avg_rating': prof.rating if prof else 0.0,
        'completion_rate': round(completion_rate, 1),
        'service_category': prof.service_category if prof else 'General',
        'is_verified': prof.verified if prof else False,
        'monthly_earnings_chart': monthly,
    })


@api_bp.route('/admin/professionals/pending')
@login_required
def get_pending_professionals():
    """Get list of professionals awaiting verification (API)"""
    if current_user.role != 'admin':
        return jsonify({'error': 'Unauthorized'}), 403
        
    pending = Professional.query.filter_by(verified=False).all()
    results = []
    for p in pending:
        user = User.query.get(p.user_id)
        if user:
            results.append({
                'id': p.id,
                'user_id': user.id,
                'username': user.username,
                'email': user.email,
                'phone': user.phone,
                'service_category': p.service_category,
                'experience_years': p.experience_years,
                'documents': p.documents,
                'status': 'pending'
            })
    return jsonify(results)


@api_bp.route('/admin/professionals/<int:prof_id>/verify', methods=['POST'])
@login_required
def api_verify_professional(prof_id):
    """Verify or reject a professional via JSON API"""
    if current_user.role != 'admin':
        return jsonify({'error': 'Unauthorized'}), 403
        
    prof = Professional.query.get_or_404(prof_id)
    data = request.get_json() or {}
    action = data.get('action', 'approve')
    
    if action == 'approve':
        prof.verified = True
        db.session.commit()
        message = f'Professional {prof.user.username} has been verified.'
        notif_msg = 'Your professional account has been verified! You can now accept bookings.'
        notif_type = 'success'
    else:
        # Rejection - keep as unverified or could delete
        prof.verified = False
        db.session.commit()
        message = f'Professional {prof.user.username} verification was not approved.'
        notif_msg = 'Your professional verification request was not approved. Please update your profile.'
        notif_type = 'warning'
        
    create_notification(prof.user_id, notif_msg, notif_type)
    
    return jsonify({
        'message': message, 
        'status': 'verified' if prof.verified else 'pending'
    })


@api_bp.route('/notifications/count')
@login_required
def notification_count():
    """Get unread notification count"""
    count = Notification.query.filter_by(
        user_id=current_user.id, is_read=False
    ).count()
    return jsonify({'count': count})


# =====================================================
# JWT API LOGIN (for external API access)
# =====================================================

@api_bp.route('/auth/login', methods=['POST'])
def api_login():
    """JWT token login endpoint for API consumers"""
    data = request.get_json()
    if not data or not data.get('email') or not data.get('password'):
        return jsonify({'error': 'Email and password required'}), 400

    user = User.query.filter_by(email=data['email']).first()
    if not user or not user.check_password(data['password']):
        return jsonify({'error': 'Invalid credentials'}), 401

    role = data.get('role')
    if role and user.role != role:
        return jsonify({'error': f'Please sign in as a {user.role.title()}.'}), 401

    if not user.is_active:
        return jsonify({'error': 'Account deactivated'}), 403

    # Log in the user for session-based authentication (used by Header)
    login_user(user)
    access_token = create_access_token(identity=str(user.id))
    return jsonify({
        'access_token': access_token,
        'user': {
            'id': user.id,
            'username': user.username,
            'email': user.email,
            'role': user.role,
        }
    }), 200


@api_bp.route('/auth/check', methods=['GET'])
def check_auth():
    """Check if user is authenticated and return user info"""
    if current_user.is_authenticated:
        return jsonify({
            'authenticated': True,
            'user': {
                'id': current_user.id,
                'username': current_user.username,
                'email': current_user.email,
                'role': current_user.role,
            }
        }), 200
    else:
        return jsonify({'authenticated': False}), 401


@api_bp.route('/auth/logout', methods=['POST'])
def api_logout():
    """API logout endpoint - clears session and returns JSON response"""
    logout_user()
    return jsonify({'message': 'Successfully logged out'}), 200


@api_bp.route('/customer/bookings', methods=['GET'])
@login_required
def get_customer_bookings_list():
    """Return all bookings for the currently logged-in customer."""
    if current_user.role != 'customer':
        return jsonify({'error': 'Unauthorized'}), 403

    bookings = Booking.query.filter_by(customer_id=current_user.id).order_by(Booking.booking_date.desc()).all()
    result = []
    for b in bookings:
        svc = Service.query.get(b.service_id)
        prof_name = None
        if b.professional_id:
            prof_user = User.query.get(b.professional_id)
            if prof_user:
                prof_name = prof_user.username

        result.append({
            'id': b.id,
            'service_name': svc.name if svc else 'Unknown',
            'service_id': svc.id if svc else None,
            'date': b.booking_date.strftime('%Y-%m-%d') if b.booking_date else '',
            'time': b.booking_time.strftime('%I:%M %p') if b.booking_time else '',
            'address': b.address or '',
            'status': b.status,
            'professional': prof_name,
            'price': float(b.price or 0),
            'notes': b.notes or '',
        })

    return jsonify(result)


# =====================================================
# CUSTOMER BOOKING CREATION (Next.js frontend)
# =====================================================


# Keywords drawn from each service slug that appear in both Service.name / Service.category
# and Professional.service_category in the DB, enabling flexible cross-matching.
SLUG_KEYWORDS = {
    'electrician':     ['electric'],
    'plumber':         ['plumb'],
    'cleaner':         ['clean'],
    'carpenter':       ['carp', 'wood'],
    'ac-repair':       ['ac', 'hvac', 'air'],
    'pest-control':    ['pest'],
    'painter':         ['paint'],
    'appliance-repair':['appliance'],
}


def _find_service_by_slug(slug: str):
    """Resolve a frontend service slug to a DB Service record using keyword matching."""
    keywords = SLUG_KEYWORDS.get(slug, [slug])
    for kw in keywords:
        svc = Service.query.filter(
            (Service.name.ilike(f'%{kw}%') | Service.category.ilike(f'%{kw}%')),
            Service.is_active == True
        ).first()
        if svc:
            return svc
    return None


def _professionals_for_service(service):
    """Return all verified professionals whose service_category keyword-matches this service."""
    # Build a set of keywords from the service name and category
    combined = f"{service.name} {service.category}".lower()
    all_pros = Professional.query.filter_by(verified=True).all()
    matched = []
    for p in all_pros:
        cat = (p.service_category or '').lower()
        # Check if any word in the professional's category appears in the service text
        if any(word in combined for word in cat.replace('-', ' ').split()):
            matched.append(p)
    return matched


@api_bp.route('/services/<slug>/professionals', methods=['GET'])
def get_professionals_for_service(slug):
    """Public endpoint: return verified professionals matching a service slug."""
    service = _find_service_by_slug(slug)
    if not service:
        return jsonify([])

    matched = _professionals_for_service(service)
    result = []
    for p in matched:
        user = User.query.get(p.user_id)
        if user and user.is_active:
            result.append({
                'id': p.id,
                'user_id': user.id,
                'username': user.username,
                'service_category': p.service_category,
                'experience_years': p.experience_years,
                'rating': p.rating or 0,
                'total_jobs': p.total_jobs or 0,
                'hourly_rate': p.hourly_rate if hasattr(p, 'hourly_rate') else 500,
                'verified': p.verified,
                'reviewCount': Review.query.filter_by(professional_id=p.id).count(),
            })
    # Sort by rating descending
    result.sort(key=lambda x: x['rating'], reverse=True)
    return jsonify(result)


@api_bp.route('/bookings', methods=['POST'])
@login_required
def create_booking():
    """Create a new booking from the Next.js frontend and notify all matching professionals."""
    if current_user.role != 'customer':
        return jsonify({'error': 'Only customers can create bookings'}), 403

    data = request.get_json() or {}
    service_slug = data.get('service', '')
    date_str = data.get('date', '')
    time_str = data.get('time', '')
    address = data.get('address', '')
    city = data.get('city', '')
    notes = data.get('notes', '')
    package_type = data.get('package_type', 'basic')  # 'basic' or 'premium'
    provider_id = data.get('provider_id')               # user_id of chosen professional (premium only)
    explicit_price = data.get('price')                   # price passed from frontend

    if not all([service_slug, date_str, time_str, address, city]):
        return jsonify({'error': 'service, date, time, address and city are required'}), 400

    # Resolve the service slug to a DB Service record using keyword matching
    service = _find_service_by_slug(service_slug)
    if not service:
        return jsonify({'error': f'Service "{service_slug}" not found. Please contact support.'}), 404

    # Parse date
    try:
        booking_date = datetime.strptime(date_str, '%Y-%m-%d').date()
    except ValueError:
        return jsonify({'error': 'Invalid date format, expected YYYY-MM-DD'}), 400

    # Parse time — handles "9:00 AM", "10:00 AM", "14:00", etc.
    time_str_clean = time_str.strip()
    booking_time = None
    for fmt in ('%I:%M %p', '%I:%M%p', '%H:%M', '%H:%M:%S'):
        try:
            booking_time = datetime.strptime(time_str_clean, fmt).time()
            break
        except ValueError:
            continue
    if booking_time is None:
        return jsonify({'error': f'Invalid time format: {time_str}'}), 400

    full_address = f'{address}, {city}'

    # Use explicit price from frontend if provided; else fall back to service base_price
    price = float(explicit_price) if explicit_price else service.base_price

    # Premium booking: assign provider directly
    if package_type == 'premium' and provider_id:
        provider_id_int = int(provider_id)
        booking = Booking(
            customer_id=current_user.id,
            service_id=service.id,
            professional_id=provider_id_int,
            booking_date=booking_date,
            booking_time=booking_time,
            address=full_address,
            notes=notes,
            price=price,
            status='accepted',
        )
        db.session.add(booking)
        db.session.commit()

        # Notify the specific professional
        create_notification(
            provider_id_int,
            f'Premium booking! {service.name} job #{booking.id} on {booking_date.strftime("%b %d")} has been assigned to you.',
            'success',
            '/professional/dashboard'
        )

        # Notify customer
        create_notification(
            current_user.id,
            f'Premium booking #{booking.id} for {service.name} confirmed! Your chosen professional has been assigned.',
            'success'
        )

        return jsonify({
            'message': 'Premium booking created — professional assigned',
            'booking_id': booking.id,
            'service': service.name,
            'date': booking_date.isoformat(),
            'status': 'accepted',
            'package': 'premium',
        }), 201
    else:
        # Basic booking: no provider yet, broadcast to all matching pros
        booking = Booking(
            customer_id=current_user.id,
            service_id=service.id,
            booking_date=booking_date,
            booking_time=booking_time,
            address=full_address,
            notes=notes,
            price=price,
            status='pending',
        )
        db.session.add(booking)
        db.session.commit()

        # Broadcast to all verified professionals that match this service
        professionals = _professionals_for_service(service)
        for prof in professionals:
            create_notification(
                prof.user_id,
                f'New {service.name} job available! Booking #{booking.id} on {booking_date.strftime("%b %d")} — check your dashboard to accept.',
                'info',
                '/professional/dashboard'
            )

        # Notify customer
        create_notification(
            current_user.id,
            f'Booking #{booking.id} for {service.name} on {booking_date.strftime("%b %d, %Y")} created! Professionals are being notified.',
            'success'
        )

        return jsonify({
            'message': 'Booking created successfully',
            'booking_id': booking.id,
            'service': service.name,
            'date': booking_date.isoformat(),
            'status': 'pending',
            'package': 'basic',
            'professionals_notified': len(professionals),
        }), 201



@api_bp.route('/professional/pending-requests', methods=['GET'])
@login_required
def get_pending_requests():
    """Return all open (pending, no professional assigned) bookings for this professional's category."""
    if current_user.role != 'professional':
        return jsonify({'error': 'Unauthorized'}), 403

    prof = Professional.query.filter_by(user_id=current_user.id).first()
    if not prof:
        return jsonify({'error': 'Professional profile not found'}), 404

    # Get all pending, unassigned bookings then filter using keyword matching
    all_pending = Booking.query.filter(
        Booking.status == 'pending',
        Booking.professional_id == None  # noqa: E711 — SQLAlchemy IS NULL
    ).order_by(Booking.booking_date.asc()).all()

    # Build a set of keywords from professional's service_category
    prof_cat = (prof.service_category or '').lower().replace('-', ' ')
    # Start with words from the category itself
    prof_keywords = set(prof_cat.split())
    # Also add SLUG_KEYWORDS entries that match this professional's category
    for slug, kws in SLUG_KEYWORDS.items():
        # If the slug or any keyword appears in the professional's category, add all keywords
        if slug in prof_cat or any(kw in prof_cat for kw in kws):
            prof_keywords.update(kws)
            prof_keywords.add(slug)

    result = []
    for b in all_pending:
        svc = Service.query.get(b.service_id)
        if not svc:
            continue
        # Match: any keyword from professional's expanded set appears in service name or category
        svc_text = f'{svc.name} {svc.category}'.lower()
        if not any(kw in svc_text for kw in prof_keywords):
            continue
        customer = User.query.get(b.customer_id)
        result.append({
            'id': b.id,
            'service_name': svc.name,
            'customer_name': customer.username if customer else 'Unknown',
            'date': b.booking_date.strftime('%b %d, %Y'),
            'time': b.booking_time.strftime('%I:%M %p') if b.booking_time else '',
            'address': b.address,
            'price': float(b.price or 0),
        })

    return jsonify(result)


@api_bp.route('/professional/booking/<int:booking_id>/accept', methods=['POST'])
@login_required
def api_accept_booking(booking_id):
    """Accept an open booking (JSON API version for Next.js dashboard)."""
    if current_user.role != 'professional':
        return jsonify({'error': 'Unauthorized'}), 403

    prof = Professional.query.filter_by(user_id=current_user.id).first()
    if not prof or not prof.verified:
        return jsonify({'error': 'Your account must be verified before accepting jobs'}), 403

    booking = Booking.query.get_or_404(booking_id)

    if booking.status != 'pending' or booking.professional_id is not None:
        return jsonify({'error': 'This booking is no longer available'}), 409

    booking.professional_id = current_user.id
    booking.status = 'accepted'
    db.session.commit()

    # Notify customer
    create_notification(
        booking.customer_id,
        f'Great news! Your booking #{booking.id} has been accepted by {current_user.username}.',
        'success'
    )

    return jsonify({'message': 'Booking accepted successfully', 'booking_id': booking.id}), 200


@api_bp.route('/professional/booking/<int:booking_id>/cancel', methods=['POST'])
@login_required
def api_professional_cancel_booking(booking_id):
    """Professional cancels/rejects an accepted booking.
    Resets booking to pending so another professional can pick it up.
    Notifies the customer that the professional rejected the service."""
    if current_user.role != 'professional':
        return jsonify({'error': 'Unauthorized'}), 403

    booking = Booking.query.get_or_404(booking_id)

    if booking.professional_id != current_user.id:
        return jsonify({'error': 'Not your booking'}), 403

    if booking.status not in ('accepted', 'confirmed'):
        return jsonify({'error': f'Cannot cancel a booking with status "{booking.status}"'}), 400

    # Reset booking so another professional can accept
    booking.professional_id = None
    booking.status = 'pending'
    booking.updated_at = datetime.utcnow()
    db.session.commit()

    # Notify customer
    create_notification(
        booking.customer_id,
        f'Booking #{booking.id} was rejected by {current_user.username}. '
        f'We are finding another professional for you.',
        'warning'
    )

    return jsonify({'message': 'Booking cancelled. It is now available for other professionals.'}), 200

# =====================================================
# BOOKING MANAGEMENT API ENDPOINTS
# =====================================================

@api_bp.route('/bookings/<int:booking_id>', methods=['PUT'])
@login_required
def update_booking(booking_id):
    """Update booking details (address, date, time, notes)"""
    booking = Booking.query.get_or_404(booking_id)
    
    # Verify ownership
    if booking.customer_id != current_user.id:
        return jsonify({'error': 'Unauthorized'}), 403
    
    # Only allow editing of pending and scheduled bookings
    if booking.status not in ['pending', 'scheduled']:
        return jsonify({'error': 'Can only edit pending or scheduled bookings'}), 400
    
    data = request.get_json() or {}
    
    # Update allowed fields
    if 'date' in data:
        try:
            booking.booking_date = datetime.strptime(data['date'], '%Y-%m-%d').date()
        except ValueError:
            return jsonify({'error': 'Invalid date format'}), 400
    
    if 'time' in data:
        try:
            booking.booking_time = datetime.strptime(data['time'], '%H:%M').time()
        except ValueError:
            return jsonify({'error': 'Invalid time format'}), 400
    
    if 'address' in data:
        booking.address = data['address']
    
    if 'notes' in data:
        booking.notes = data['notes']
    
    booking.updated_at = datetime.utcnow()
    db.session.commit()
    
    # Notify professional if assigned
    if booking.professional_id:
        create_notification(
            booking.professional_id,
            f'Booking #{booking.id} has been updated by customer',
            'info'
        )
    
    return jsonify({
        'message': 'Booking updated successfully',
        'booking': {
            'id': booking.id,
            'status': booking.status,
            'booking_date': booking.booking_date.isoformat(),
            'booking_time': booking.booking_time.isoformat(),
        }
    }), 200


@api_bp.route('/bookings/<int:booking_id>/reschedule', methods=['PUT'])
@login_required
def reschedule_booking(booking_id):
    """Reschedule a booking to a new date and time"""
    booking = Booking.query.get_or_404(booking_id)
    
    # Verify ownership
    if booking.customer_id != current_user.id:
        return jsonify({'error': 'Unauthorized'}), 403
    
    # Only allow rescheduling of pending and scheduled bookings
    if booking.status not in ['pending', 'scheduled']:
        return jsonify({'error': 'Can only reschedule pending or scheduled bookings'}), 400
    
    data = request.get_json() or {}
    
    # Validate required fields
    if 'date' not in data or 'time' not in data:
        return jsonify({'error': 'Date and time are required'}), 400
    
    try:
        new_date = datetime.strptime(data['date'], '%Y-%m-%d').date()
        new_time = datetime.strptime(data['time'], '%H:%M').time()
    except ValueError:
        return jsonify({'error': 'Invalid date or time format'}), 400
    
    # Validate future date (24 hours minimum)
    from datetime import timedelta
    min_reschedule_time = datetime.utcnow() + timedelta(hours=24)
    new_datetime = datetime.combine(new_date, new_time)
    
    if new_datetime <= min_reschedule_time:
        return jsonify({'error': 'Rescheduling requires at least 24 hours notice'}), 400
    
    # Update booking
    booking.booking_date = new_date
    booking.booking_time = new_time
    booking.updated_at = datetime.utcnow()
    db.session.commit()
    
    # Notify professional if assigned
    if booking.professional_id:
        create_notification(
            booking.professional_id,
            f'Booking #{booking.id} has been rescheduled to {new_date} at {new_time.strftime("%H:%M")}',
            'info'
        )
    
    # Notify customer
    create_notification(
        booking.customer_id,
        f'Booking rescheduled to {new_date.strftime("%B %d, %Y")} at {new_time.strftime("%I:%M %p")}',
        'success'
    )
    
    return jsonify({
        'message': 'Booking rescheduled successfully',
        'booking': {
            'id': booking.id,
            'booking_date': booking.booking_date.isoformat(),
            'booking_time': booking.booking_time.isoformat(),
        }
    }), 200


@api_bp.route('/bookings/<int:booking_id>/cancel', methods=['PUT'])
@login_required
@role_required('customer')
def cancel_booking_api(booking_id):
    """Cancel a booking with reason - Fixed unauthorized error handling"""
    print(f"[DEBUG CANCEL] Attempting cancel for booking {booking_id}")
    print(f"[DEBUG CANCEL] Current user: ID={current_user.id}, Role={getattr(current_user, 'role', 'None')}")
    
    booking = Booking.query.get_or_404(booking_id)
    print(f"[DEBUG CANCEL] Booking {booking_id} found: customer_id={booking.customer_id}, status={booking.status}")
    
    # Explicit role check
    if not hasattr(current_user, 'role') or current_user.role != 'customer':
        print(f"[DEBUG CANCEL] Role mismatch: expected 'customer', got {getattr(current_user, 'role', 'unknown')}")
        return jsonify({
            'error': 'Unauthorized: Customer role required',
            'debug': {'user_role': getattr(current_user, 'role', 'None')}
        }), 403
    
    # Verify ownership
    if booking.customer_id != current_user.id:
        print(f"[DEBUG CANCEL] Ownership mismatch: booking customer_id={booking.customer_id}, user_id={current_user.id}")
        return jsonify({
            'error': 'Unauthorized: Not the booking owner',
            'debug': {'booking_customer_id': booking.customer_id, 'user_id': current_user.id}
        }), 403
    
    # Allow cancellation of pending, scheduled, and confirmed bookings
    allowed_statuses = ['pending', 'scheduled', 'confirmed']
    if booking.status not in allowed_statuses:
        return jsonify({
            'error': f'Cannot cancel booking in status "{booking.status}". Allowed: {allowed_statuses}'
        }), 400
    
    data = request.get_json() or {}
    reason = data.get('reason', 'Customer requested cancellation')
    notes = data.get('notes', '')
    print(f"[DEBUG CANCEL] Reason: {reason}")
    
    # Calculate refund based on cancellation time
    from datetime import timedelta, datetime as dt
    booking_datetime = dt.combine(booking.booking_date, booking.booking_time)
    time_until_booking = booking_datetime - dt.utcnow()
    
    # Full refund if 24+ hours notice, 50% otherwise
    refund_percentage = 100 if time_until_booking >= timedelta(hours=24) else 50
    refund_amount = (booking.price * refund_percentage) / 100 if booking.price else 0
    
    # Update booking status
    booking.status = 'cancelled'
    booking.updated_at = datetime.utcnow()
    db.session.commit()
    
    print(f"[DEBUG CANCEL] Booking {booking_id} successfully cancelled")
    
    # Notify professional if assigned
    if booking.professional_id:
        create_notification(
            booking.professional_id,
            f'Booking #{booking.id} has been cancelled. Reason: {reason}',
            'alert'
        )
    
    # Notify customer
    create_notification(
        booking.customer_id,
        f'Booking cancelled. Refund: ${refund_amount:.2f}',
        'info'
    )
    
    return jsonify({
        'message': 'Booking cancelled successfully',
        'booking': {
            'id': booking.id,
            'status': booking.status,
        },
        'refund': {
            'amount': refund_amount,
            'percentage': refund_percentage,
        }
    }), 200



@api_bp.route('/bookings', methods=['GET'])
@login_required
@role_required('customer')
def get_customer_bookings():
    """Get list of current customer's bookings - for dashboard"""
    print(f"[DEBUG BOOKINGS] Fetching for customer {current_user.id}")
    
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 10, type=int)
    status_filter = request.args.get('status')
    
    query = Booking.query.filter_by(customer_id=current_user.id)\
        .order_by(Booking.created_at.desc())
    
    if status_filter:
        query = query.filter_by(status=status_filter)
    
    paginated = query.paginate(page=page, per_page=per_page, error_out=False)
    
    data = []
    for b in paginated.items:
        svc = Service.query.get(b.service_id)
        prof = User.query.get(b.professional_id) if b.professional_id else None
        data.append({
            'id': b.id,
            'service_name': svc.name if svc else 'Unknown',
            'professional_name': prof.username if prof else None,
            'date': b.booking_date.isoformat(),
            'time': str(b.booking_time) if b.booking_time else None,
            'status': b.status,
            'price': float(b.price or 0),
        })
    
    return jsonify({
        'bookings': data,
        'total': paginated.total,
        'pages': paginated.pages,
        'page': page
    })


@api_bp.route('/bookings/<int:booking_id>', methods=['GET'])
@login_required
def get_booking_details(booking_id):
    """Get single booking details"""
    booking = Booking.query.get_or_404(booking_id)
    
    if booking.customer_id != current_user.id and current_user.role != 'admin':
        return jsonify({'error': 'Unauthorized'}), 403
    
    service = Service.query.get(booking.service_id)
    customer = User.query.get(booking.customer_id)
    prof = User.query.get(booking.professional_id) if booking.professional_id else None
    
    return jsonify({
        'id': booking.id,
        'service': {'name': service.name if service else 'N/A'},
        'status': booking.status,
        'date': booking.booking_date.isoformat(),
        'time': str(booking.booking_time),
        'address': booking.address,
        'price': booking.price
    })


# =====================================================
# CUSTOMER MARK-COMPLETE & PAY
# =====================================================

@api_bp.route('/bookings/<int:booking_id>/complete', methods=['POST'])
@login_required
def customer_complete_booking(booking_id):
    """Customer marks a booking as completed and pays.
    Splits revenue 80% professional / 20% admin commission.
    Updates professional stats (total_jobs, rating via average)."""
    if current_user.role != 'customer':
        return jsonify({'error': 'Only customers can mark bookings complete'}), 403

    booking = Booking.query.get_or_404(booking_id)

    if booking.customer_id != current_user.id:
        return jsonify({'error': 'Not your booking'}), 403

    if booking.status != 'accepted':
        return jsonify({'error': f'Booking must be in "accepted" status, currently "{booking.status}"'}), 400

    if not booking.professional_id:
        return jsonify({'error': 'No professional assigned to this booking'}), 400

    # Mark completed
    booking.status = 'completed'
    booking.updated_at = datetime.utcnow()
    db.session.flush()

    # Revenue split
    total_price = float(booking.price or 0)
    professional_earnings = round(total_price * 0.80, 2)
    admin_commission = round(total_price * 0.20, 2)

    # Update professional stats
    prof = Professional.query.filter_by(user_id=booking.professional_id).first()
    if prof:
        prof.total_jobs = (prof.total_jobs or 0) + 1

    db.session.commit()

    # Notify professional
    create_notification(
        booking.professional_id,
        f'Booking #{booking.id} marked complete! '
        f'You earned ${professional_earnings:.2f}.',
        'success',
        '/professional/dashboard'
    )

    # Notify customer
    create_notification(
        current_user.id,
        f'Payment of ${total_price:.2f} processed for booking #{booking.id}. Thank you!',
        'success'
    )

    return jsonify({
        'message': 'Booking completed and payment processed',
        'booking_id': booking.id,
        'total_price': total_price,
        'professional_earnings': professional_earnings,
        'admin_commission': admin_commission,
    }), 200


# =====================================================
# PROFILE UPDATE (customers & professionals)
# =====================================================

@api_bp.route('/profile', methods=['PUT'])
@login_required
def api_update_profile():
    """Update the logged-in user's profile.
    Customers: username, email, phone.
    Professionals: + bio, address, hourly_rate, experience_years."""
    if request.is_json:
        data = request.get_json() or {}
    else:
        data = request.form.to_dict()
        
    user = current_user

    # Update basic user fields
    if 'username' in data and data['username'] != user.username:
        existing = User.query.filter_by(username=data['username']).first()
        if existing and existing.id != user.id:
            return jsonify({'error': 'Username already taken'}), 409
        user.username = data['username']

    if 'email' in data and data['email'] != user.email:
        existing = User.query.filter_by(email=data['email']).first()
        if existing and existing.id != user.id:
            return jsonify({'error': 'Email already taken'}), 409
        user.email = data['email']

    if 'phone' in data:
        user.phone = data['phone']

    # Professional-specific fields
    if user.role == 'professional':
        prof = Professional.query.filter_by(user_id=user.id).first()
        if prof:
            if 'bio' in data:
                prof.bio = data['bio']
            if 'address' in data:
                prof.address = data['address']
            if 'hourly_rate' in data:
                try:
                    prof.hourly_rate = float(data['hourly_rate'])
                except (ValueError, TypeError):
                    return jsonify({'error': 'Invalid hourly rate'}), 400
            if 'experience_years' in data:
                try:
                    prof.experience_years = int(data['experience_years'])
                except (ValueError, TypeError):
                    return jsonify({'error': 'Invalid experience years'}), 400
                    
            resume_file = request.files.get('resume')
            if resume_file:
                filename = secure_filename(f"{user.username}_resume_{resume_file.filename}")
                upload_path = os.path.join('uploads', 'resumes', filename)
                os.makedirs(os.path.dirname(upload_path), exist_ok=True)
                resume_file.save(upload_path)
                prof.documents = upload_path
                prof.verified = False  # Requires re-verification
                
                # Notify admins
                admins = User.query.filter_by(role='admin').all()
                for admin in admins:
                    db.session.add(Notification(
                        user_id=admin.id,
                        message=f"Professional '{user.username}' uploaded a new resume and needs re-verification.",
                        type='warning',
                        link='/admin/dashboard?tab=professionals'
                    ))

    user.updated_at = datetime.utcnow()
    db.session.commit()

    # Return updated profile
    result = {
        'id': user.id,
        'username': user.username,
        'email': user.email,
        'phone': user.phone,
        'role': user.role,
        'created_at': user.created_at.strftime('%Y-%m-%d %H:%M:%S'),
    }
    if user.role == 'professional':
        prof = Professional.query.filter_by(user_id=user.id).first()
        if prof:
            result.update({
                'service_category': prof.service_category,
                'bio': prof.bio,
                'address': prof.address,
                'experience_years': prof.experience_years,
                'rating': prof.rating,
                'total_jobs': prof.total_jobs,
                'hourly_rate': prof.hourly_rate,
                'is_verified': prof.verified,
                'documents': prof.documents,
            })

    return jsonify({'message': 'Profile updated', 'profile': result}), 200


@api_bp.route('/user/password', methods=['PUT'])
@login_required
def update_password():
    """Endpoint for users to update their password."""
    data = request.get_json() or {}
    current_password = data.get('current_password')
    new_password = data.get('new_password')

    if not current_password or not new_password:
        return jsonify({'error': 'Both current and new passwords are required'}), 400

    if not current_user.check_password(current_password):
        return jsonify({'error': 'Incorrect current password'}), 401

    if len(new_password) < 6:
        return jsonify({'error': 'New password must be at least 6 characters'}), 400

    current_user.set_password(new_password)
    db.session.commit()

    return jsonify({'message': 'Password updated successfully'}), 200


# =====================================================
# ADMIN — COMPLETED BOOKINGS LOG & PROFESSIONALS LIST
# =====================================================

@api_bp.route('/admin/completed-bookings', methods=['GET'])
@login_required
def admin_completed_bookings():
    """Return all completed bookings with commission breakdown for admin."""
    if current_user.role != 'admin':
        return jsonify({'error': 'Unauthorized'}), 403

    bookings = Booking.query.filter_by(status='completed')\
        .order_by(Booking.updated_at.desc()).all()

    result = []
    for b in bookings:
        svc = Service.query.get(b.service_id)
        customer = User.query.get(b.customer_id)
        prof = User.query.get(b.professional_id) if b.professional_id else None

        total_price = float(b.price or 0)
        result.append({
            'id': b.id,
            'service_name': svc.name if svc else 'Unknown',
            'customer_name': customer.username if customer else 'Unknown',
            'professional_name': prof.username if prof else 'Unassigned',
            'date': b.booking_date.strftime('%b %d, %Y') if b.booking_date else '',
            'completed_at': b.updated_at.strftime('%b %d, %Y') if b.updated_at else '',
            'total_price': total_price,
            'professional_earnings': round(total_price * 0.80, 2),
            'admin_commission': round(total_price * 0.20, 2),
        })

    return jsonify(result)


@api_bp.route('/admin/professionals', methods=['GET'])
@login_required
def admin_professionals_list():
    """Return all professionals with their details and earnings for admin."""
    if current_user.role != 'admin':
        return jsonify({'error': 'Unauthorized'}), 403

    professionals = Professional.query.all()
    result = []
    for p in professionals:
        user = User.query.get(p.user_id)
        # Calculate total earnings (80% of completed booking prices)
        completed = Booking.query.filter_by(
            professional_id=p.user_id, status='completed'
        ).all()
        total_earnings = sum((b.price or 0) * 0.80 for b in completed)

        if user:
            result.append({
                'id': p.id,
                'user_id': user.id,
                'username': user.username,
                'email': user.email,
                'phone': user.phone,
                'service_category': p.service_category,
                'experience_years': p.experience_years,
                'rating': p.rating,
                'total_jobs': p.total_jobs,
                'verified': p.verified,
                'total_earnings': round(total_earnings, 2),
                'is_active': user.is_active,
                'joined': user.created_at.strftime('%b %d, %Y'),
            })

    return jsonify(result)
