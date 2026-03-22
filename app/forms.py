"""
WTForms form definitions for HomeServe application.
Handles validation for login, registration, booking, review, contact,
service management, and professional profile forms.
"""
from flask_wtf import FlaskForm
from wtforms import (StringField, PasswordField, BooleanField, SubmitField,
                     TextAreaField, SelectField, FloatField, IntegerField,
                     FileField)
from wtforms.validators import (DataRequired, Email, EqualTo, ValidationError,
                                Length, NumberRange, Optional)
from app.models import User


class LoginForm(FlaskForm):
    """User login form"""
    email = StringField('Email', validators=[DataRequired(), Email()])
    password = PasswordField('Password', validators=[DataRequired()])
    role = StringField('Role', validators=[DataRequired()], default='customer')
    remember_me = BooleanField('Remember Me')
    submit = SubmitField('Login')


class RegisterForm(FlaskForm):
    """User registration form for customers and professionals"""
    username = StringField('Username', validators=[DataRequired(), Length(min=3, max=80)])
    email = StringField('Email', validators=[DataRequired(), Email()])
    phone = StringField('Phone', validators=[DataRequired(), Length(min=10, max=20)])
    password = PasswordField('Password', validators=[DataRequired(), Length(min=6)])
    confirm_password = PasswordField('Confirm Password', validators=[DataRequired(), EqualTo('password')])
    role = SelectField('I am a', choices=[
        ('customer', 'Customer'),
        ('professional', 'Service Professional')
    ], validators=[DataRequired()])
    # Professional-specific fields
    service_category = SelectField('Service Category', choices=[
        ('electrician', 'Electrician'),
        ('plumber', 'Plumber'),
        ('cleaner', 'Cleaner'),
        ('carpenter', 'Carpenter'),
        ('painter', 'Painter'),
        ('hvac', 'HVAC Technician'),
    ])
    address = TextAreaField('Service Area Address', validators=[Optional(), Length(max=500)])
    documents = FileField('Proof Documents (Optional)')
    submit = SubmitField('Create Account')

    def validate_username(self, username):
        """Ensure username is unique"""
        user = User.query.filter_by(username=username.data).first()
        if user:
            raise ValidationError('Username already taken.')

    def validate_email(self, email):
        """Ensure email is unique"""
        user = User.query.filter_by(email=email.data).first()
        if user:
            raise ValidationError('Email already registered.')


class BookingForm(FlaskForm):
    """Service booking form"""
    service_id = SelectField('Service', coerce=int, validators=[DataRequired()])
    booking_date = StringField('Date', validators=[DataRequired()])
    booking_time = StringField('Time', validators=[DataRequired()])
    address = TextAreaField('Service Address', validators=[DataRequired(), Length(min=10, max=500)])
    notes = TextAreaField('Additional Notes', validators=[Optional(), Length(max=500)])
    submit = SubmitField('Book Service')


class ReviewForm(FlaskForm):
    """Review and rating form for completed bookings"""
    rating = IntegerField('Rating', validators=[
        DataRequired(),
        NumberRange(min=1, max=5, message='Rating must be between 1 and 5')
    ])
    review = TextAreaField('Review', validators=[Optional(), Length(max=500)])
    submit = SubmitField('Submit Review')


class ContactForm(FlaskForm):
    """Contact/support form"""
    name = StringField('Name', validators=[DataRequired(), Length(max=100)])
    email = StringField('Email', validators=[DataRequired(), Email()])
    subject = StringField('Subject', validators=[DataRequired(), Length(max=200)])
    message = TextAreaField('Message', validators=[DataRequired(), Length(min=10, max=2000)])
    submit = SubmitField('Send Message')


class ServiceForm(FlaskForm):
    """Admin service management form (add/edit)"""
    name = StringField('Service Name', validators=[DataRequired(), Length(max=100)])
    description = TextAreaField('Description', validators=[Optional(), Length(max=1000)])
    category = SelectField('Category', choices=[
        ('electrician', 'Electrician'),
        ('plumber', 'Plumber'),
        ('cleaner', 'Cleaner'),
        ('carpenter', 'Carpenter'),
        ('painter', 'Painter'),
        ('hvac', 'HVAC Technician'),
    ], validators=[DataRequired()])
    icon = StringField('Icon Class', validators=[Optional(), Length(max=50)])
    base_price = FloatField('Base Price ($)', validators=[DataRequired(), NumberRange(min=0)])
    duration_minutes = IntegerField('Duration (minutes)', validators=[DataRequired(), NumberRange(min=15)])
    submit = SubmitField('Save Service')


class ProfessionalProfileForm(FlaskForm):
    """Professional profile update form"""
    bio = TextAreaField('Bio / About Me', validators=[Optional(), Length(max=1000)])
    address = TextAreaField('Service Area Address', validators=[Optional(), Length(max=500)])
    experience_years = IntegerField('Years of Experience', validators=[Optional(), NumberRange(min=0, max=50)])
    hourly_rate = FloatField('Hourly Rate ($)', validators=[Optional(), NumberRange(min=0)])
    service_category = SelectField('Service Category', choices=[
        ('electrician', 'Electrician'),
        ('plumber', 'Plumber'),
        ('cleaner', 'Cleaner'),
        ('carpenter', 'Carpenter'),
        ('painter', 'Painter'),
        ('hvac', 'HVAC Technician'),
    ], validators=[DataRequired()])
    documents = FileField('Upload New Documents (Optional)')
    submit = SubmitField('Update Profile')
