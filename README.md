# HomeServe - Household Services Booking Platform

A modern Flask-based web application for booking and managing household services with a dark-themed, responsive interface built with Bootstrap 5, HTML5, CSS3, and Jinja2 templates.

## 🎨 Features

### Customer Features
- Browse and search household services
- Book services with date/time selection
- View booking history and status
- Rate and review completed services
- Responsive dashboard with booking management
- Cancel pending bookings

### Professional Features
- View pending service requests
- Accept or reject booking requests
- Track today's bookings
- View completed jobs and earnings
- Monthly earnings breakdown
- Track professional ratings

### Admin Features
- System dashboard with key statistics
- User management (customers and professionals)
- Service management
- Booking oversight
- Revenue tracking
- Export reports (CSV/PDF)

### Design Features
- **Dark Theme**: Professional dark interface with cyan and purple accents
- **Glassmorphism**: Frosted glass effect on cards and modals
- **Responsive**: Mobile-first design that works on all devices
- **Smooth Animations**: Fade-in, slide, and glow effects
- **Modern Typography**: Poppins and Inter fonts from Google Fonts
- **Accessibility**: WCAG compliant with proper contrast ratios

## 🛠️ Technology Stack

- **Backend**: Flask 3.0.0
- **Frontend**: HTML5, CSS3, Bootstrap 5.3.0
- **Templating**: Jinja2
- **Database**: SQLite (easily upgradable to PostgreSQL)
- **Authentication**: Flask-Login
- **Forms**: Flask-WTF
- **Security**: Werkzeug password hashing with bcrypt

## 📋 Project Structure

```
app/
├── __init__.py           # Application factory
├── models.py             # SQLAlchemy models (User, Professional, Service, Booking)
├── forms.py              # WTForms for user input
├── routes.py             # All Flask routes and blueprints
├── templates/            # Jinja2 templates
│   ├── base.html         # Base layout
│   ├── index.html        # Home page
│   ├── services.html     # Services listing
│   ├── service_detail.html
│   ├── contact.html
│   ├── auth/
│   │   ├── login.html
│   │   └── register.html
│   ├── customer/
│   │   ├── dashboard.html
│   │   ├── book_service.html
│   │   └── review_booking.html
│   ├── professional/
│   │   ├── dashboard.html
│   │   └── earnings.html
│   └── admin/
│       └── dashboard.html
└── static/
    ├── css/
    │   └── style.css     # Global styles + dark theme
    └── js/
        └── main.js       # Client-side functionality

config.py                 # Configuration
run.py                    # Application entry point
requirements.txt          # Python dependencies
```

## 🚀 Getting Started

### Prerequisites
- Python 3.8+
- pip (Python package manager)
- Modern web browser

### Installation

1. **Clone the repository** (or extract the project)
   ```bash
   cd household-services
   ```

2. **Create a virtual environment**
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Run the application**
   ```bash
   python run.py
   ```

5. **Access the application**
   - Open your browser and go to `http://localhost:5000`

### Initial Setup

The application automatically:
- Creates the SQLite database
- Sets up all required tables
- Seeds the database with 6 default services

### Test Accounts

You can create accounts for different roles:

**Customer Account**
- Navigate to Sign Up
- Enter details and select "Customer" role

**Professional Account**
- Navigate to Sign Up
- Select "Service Professional" role
- Choose a service category (Electrician, Plumber, etc.)

**Admin Account**
- Create through Django admin or database directly

## 🎯 Color System

### Dark Theme Palette
- **Background**: `#0f172a` (Dark Slate)
- **Card Background**: `#1a1f35` (Slightly Lighter)
- **Primary (Cyan)**: `#06c9d9` (Electric Cyan)
- **Secondary (Purple)**: `#a78bfa` (Violet)
- **Accent (Amber)**: `#f59e0b` (Warm Amber)
- **Text Primary**: `#f1f5f9` (Light Gray)
- **Text Secondary**: `#cbd5e1` (Muted Gray)

## 🎨 CSS Features

- **Glassmorphism Cards**: Semi-transparent backgrounds with backdrop blur
- **Gradient Text**: Multi-color gradient on headings
- **Glow Effects**: Box shadows with cyan glow on CTAs
- **Smooth Animations**: Fade-in, slide, and pulse animations
- **Responsive Grid**: Bootstrap grid system for mobile, tablet, desktop
- **Custom Scrollbar**: Styled scrollbar matching theme

## 📱 Responsive Design

- **Mobile** (< 576px): Optimized single column layout
- **Tablet** (576px - 768px): Two column grid
- **Desktop** (> 768px): Full multi-column layout

## 🔒 Security Features

- **Password Hashing**: Werkzeug security with bcrypt
- **CSRF Protection**: Flask-WTF CSRF tokens on all forms
- **Session Management**: Secure HTTP-only cookies
- **SQL Injection Prevention**: SQLAlchemy parameterized queries
- **Role-Based Access**: User roles control page access

## 📊 Database Models

### User
- id, username, email, password_hash, phone, role, created_at, updated_at
- Roles: customer, professional, admin

### Professional
- id, user_id, service_category, bio, rating, total_jobs, hourly_rate, verified

### Service
- id, name, description, category, icon, base_price, duration_minutes

### Booking
- id, customer_id, professional_id, service_id, booking_date, booking_time
- status (pending, accepted, completed, cancelled)
- price, rating, review

## 🚀 Deployment

### Production Checklist
- [ ] Set `DEBUG = False` in config.py
- [ ] Generate strong `SECRET_KEY`
- [ ] Use PostgreSQL instead of SQLite
- [ ] Enable `SESSION_COOKIE_SECURE = True`
- [ ] Configure allowed hosts
- [ ] Set up HTTPS
- [ ] Configure environment variables

### Example Production Config
```python
DEBUG = False
SQLALCHEMY_DATABASE_URI = 'postgresql://user:password@localhost/homeserve'
SESSION_COOKIE_SECURE = True
SESSION_COOKIE_HTTPONLY = True
```

## 📝 API Endpoints

### Public Routes
- `GET /` - Home page
- `GET /services` - Services listing with filters
- `GET /service/<id>` - Service details
- `GET /contact` - Contact page
- `POST /contact` - Submit contact form

### Authentication
- `GET/POST /auth/login` - Login
- `GET/POST /auth/register` - Registration
- `GET /auth/logout` - Logout

### Customer Routes
- `GET /customer/dashboard` - Dashboard with bookings
- `GET/POST /customer/book` - Book a service
- `POST /customer/booking/<id>/cancel` - Cancel booking
- `GET/POST /customer/booking/<id>/review` - Review service

### Professional Routes
- `GET /professional/dashboard` - Pending requests and today's bookings
- `POST /professional/booking/<id>/accept` - Accept request
- `POST /professional/booking/<id>/complete` - Complete booking
- `GET /professional/earnings` - Earnings dashboard

### Admin Routes
- `GET /admin/dashboard` - System overview and statistics

## 🐛 Troubleshooting

### Database Issues
```bash
# Reset database
rm app/homeserve.db
python run.py  # Recreates tables
```

### Missing Dependencies
```bash
pip install --upgrade -r requirements.txt
```

### Port Already in Use
```bash
# Change port in run.py or use environment variable
export FLASK_ENV=development
python run.py --port 5001
```

## 📚 Future Enhancements

- Real-time notifications (WebSockets)
- Payment integration (Stripe)
- Automated email confirmations
- SMS notifications
- Advanced search and filtering
- Professional verification system
- Dispute resolution system
- Analytics dashboard

## 📄 License

This project is licensed under the MIT License.

## 💬 Support

For support, please contact support@homeserve.com or open an issue in the repository.

## 👨‍💻 Development

### Running with Debug Mode
```bash
export FLASK_ENV=development
export FLASK_APP=run.py
flask run
```

### Database Shell
```bash
python
>>> from app import create_app, db
>>> app = create_app()
>>> with app.app_context():
>>>     db.create_all()
```

### Run Database Migrations
```bash
python run.py
```

---

**Built with ❤️ using Flask, Bootstrap 5, and modern web technologies**
