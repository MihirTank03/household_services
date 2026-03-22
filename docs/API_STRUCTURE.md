"""
HOMESERVE - BACKEND API ARCHITECTURE
Complete REST API structure for modern household services platform
Integrated with Python ML/Data Mining for recommendations

API BASE: /api/v1
Authentication: JWT Tokens
Response Format: JSON
"""

# ============================================================================
# 1. AUTHENTICATION & USER MANAGEMENT
# ============================================================================

"""
POST /api/v1/auth/register
Create new user account (customer, professional, or admin)

Request:
{
    "username": "string",
    "email": "string",
    "password": "string",
    "phone": "string",
    "role": "customer|professional",
    "service_category": "string (if professional)",
    "address": "string (if professional)"
}

Response:
{
    "success": true,
    "user_id": int,
    "token": "jwt_token"
}
"""

"""
POST /api/v1/auth/login
User login

Request:
{
    "email": "string",
    "password": "string"
}

Response:
{
    "token": "jwt_token",
    "user": {
        "id": int,
        "username": "string",
        "email": "string",
        "role": "customer|professional|admin",
        "avatar": "url"
    }
}
"""

"""
POST /api/v1/auth/logout
Logout user and invalidate token

Response:
{
    "success": true,
    "message": "Logged out successfully"
}
"""

"""
GET /api/v1/auth/profile
Get current user profile
Requires: JWT token

Response:
{
    "id": int,
    "username": "string",
    "email": "string",
    "phone": "string",
    "role": "string",
    "avatar": "url",
    "created_at": "timestamp",
    "saved_providers": [int],
    "rating": float
}
"""

"""
PUT /api/v1/auth/profile
Update user profile
Requires: JWT token

Request:
{
    "avatar": "file",
    "phone": "string",
    "bio": "string"
}

Response:
{
    "success": true,
    "profile": {...}
}
"""

# ============================================================================
# 2. SERVICES BROWSE & SEARCH
# ============================================================================

"""
GET /api/v1/services
Get all available services with pagination

Query Parameters:
- page: int (default: 1)
- per_page: int (default: 20)
- category: string (filter by category)
- sort_by: "popular|price|rating|newest" (default: popular)
- min_price: float
- max_price: float
- min_rating: float

Response:
{
    "services": [
        {
            "id": int,
            "name": "string",
            "category": "string",
            "description": "string",
            "image": "url",
            "base_price": float,
            "duration_minutes": int,
            "rating": float,
            "reviews_count": int,
            "recommended": boolean,
            "trending": boolean
        }
    ],
    "total": int,
    "page": int,
    "pages": int
}
"""

"""
GET /api/v1/services/{id}
Get detailed service information

Response:
{
    "id": int,
    "name": "string",
    "description": "string",
    "category": "string",
    "images": ["url"],
    "rating": float,
    "reviews_count": int,
    "features": ["string"],
    "packages": [
        {
            "id": int,
            "name": "string",
            "duration": int,
            "price": float,
            "description": "string",
            "includes": ["string"]
        }
    ],
    "providers": [
        {
            "id": int,
            "name": "string",
            "avatar": "url",
            "rating": float,
            "reviews": int,
            "jobs_completed": int,
            "experience_years": int,
            "verified": boolean
        }
    ],
    "reviews": [
        {
            "id": int,
            "author": "string",
            "rating": int,
            "content": "string",
            "helpful": int,
            "created_at": "timestamp"
        }
    ]
}
"""

"""
GET /api/v1/services/search
Advanced search with filters

Query Parameters:
- q: string (search query)
- category: string
- location: string
- min_price: float
- max_price: float
- min_rating: float
- verified_only: boolean

Response: Same as GET /api/v1/services
"""

# ============================================================================
# 3. RECOMMENDATIONS (AI/ML)
# ============================================================================

"""
GET /api/v1/recommendations
Get personalized service recommendations for current user
Uses ML algorithms: Collaborative filtering, Content-based, Behavioral

Query Parameters:
- type: "personalized|trending|similar|complete_profile"
- limit: int (default: 10)

Response:
{
    "recommendations": [
        {
            "id": int,
            "name": "string",
            "reason": "string (e.g., 'Based on your interests')",
            "confidence_score": float,
            "service": {...}
        }
    ],
    "algorithm": "string"
}
"""

"""
GET /api/v1/analytics/trending
Get trending services and demand prediction

Response:
{
    "trending_services": [
        {
            "id": int,
            "name": "string",
            "trend_score": float,
            "bookings_this_week": int,
            "growth_percent": float
        }
    ],
    "demand_forecast": [
        {
            "service": "string",
            "week": "string",
            "predicted_demand": float
        }
    ]
}
"""

"""
GET /api/v1/analytics/customer-behavior
Get customer behavior insights (Admin only)

Response:
{
    "popular_services": [...],
    "peak_booking_hours": [...],
    "average_rating_by_category": {...},
    "customer_retention_rate": float
}
"""

# ============================================================================
# 4. PROFESSIONALS / PROVIDERS
# ============================================================================

"""
GET /api/v1/professionals
Get all professionals with filters

Query Parameters:
- service_category: string
- location: string
- min_rating: float
- verified_only: boolean
- available_today: boolean

Response:
{
    "professionals": [
        {
            "id": int,
            "name": "string",
            "category": "string",
            "avatar": "url",
            "rating": float,
            "reviews": int,
            "jobs_completed": int,
            "hourly_rate": float,
            "experience_years": int,
            "verified": boolean,
            "available_slots": [
                {
                    "date": "date",
                    "times": ["HH:MM"]
                }
            ]
        }
    ]
}
"""

"""
GET /api/v1/professionals/{id}
Get detailed professional profile

Response:
{
    "id": int,
    "name": "string",
    "category": "string",
    "avatar": "url",
    "bio": "string",
    "rating": float,
    "reviews_count": int,
    "jobs_completed": int,
    "hourly_rate": float,
    "experience_years": int,
    "service_area": "string",
    "verified": boolean,
    "verified_at": "timestamp",
    "response_time_minutes": int,
    "availability_calendar": {...},
    "recent_reviews": [...],
    "job_history": [...]
}
"""

"""
PUT /api/v1/professionals/{id}/profile
Update professional profile (Professional only)

Request:
{
    "bio": "string",
    "hourly_rate": float,
    "service_area": "string",
    "availability": {...}
}

Response:
{
    "success": true,
    "profile": {...}
}
"""

"""
GET /api/v1/professionals/{id}/availability
Get professional availability

Response:
{
    "available_slots": [
        {
            "date": "date",
            "times": ["HH:MM", "HH:MM"]
        }
    ]
}
"""

# ============================================================================
# 5. BOOKINGS
# ============================================================================

"""
POST /api/v1/bookings
Create new booking

Request:
{
    "service_id": int,
    "professional_id": int,
    "booking_date": "YYYY-MM-DD",
    "booking_time": "HH:MM",
    "duration_hours": int,
    "address": "string",
    "notes": "string"
}

Response:
{
    "id": int,
    "booking_number": "string",
    "status": "pending|accepted|in_progress|completed|cancelled",
    "estimated_total": float,
    "created_at": "timestamp"
}
"""

"""
GET /api/v1/bookings
Get user's bookings (customer or professional)

Query Parameters:
- status: "all|pending|accepted|in_progress|completed|cancelled"
- page: int

Response:
{
    "bookings": [
        {
            "id": int,
            "booking_number": "string",
            "service": {...},
            "professional": {...},
            "customer": {...},
            "booking_date": "date",
            "booking_time": "time",
            "duration": int,
            "status": "string",
            "price": float,
            "address": "string",
            "location": {...},
            "created_at": "timestamp"
        }
    ]
}
"""

"""
GET /api/v1/bookings/{id}
Get booking details

Response:
{
    "id": int,
    "booking_number": "string",
    "service": {...},
    "professional": {...},
    "customer": {...},
    "booking_date": "date",
    "booking_time": "time",
    "duration": int,
    "status": "string",
    "price": float,
    "address": "string",
    "tracking": {
        "current_location": {...},
        "eta_minutes": int,
        "professional_name": "string",
        "live_tracking_url": "string"
    },
    "payment": {
        "status": "pending|completed",
        "method": "credit_card|upi|wallet",
        "amount": float
    }
}
"""

"""
PUT /api/v1/bookings/{id}/confirm
Confirm booking and process payment

Response:
{
    "success": true,
    "booking": {...},
    "payment_receipt": {...}
}
"""

"""
POST /api/v1/bookings/{id}/cancel
Cancel a booking

Request:
{
    "reason": "string (optional)"
}

Response:
{
    "success": true,
    "refund_amount": float,
    "refund_status": "processed|pending"
}
"""

"""
PUT /api/v1/bookings/{id}/accept
Accept booking (Professional only)

Response:
{
    "success": true,
    "booking": {...}
}
"""

"""
PUT /api/v1/bookings/{id}/reject
Reject booking (Professional only)

Request:
{
    "reason": "string"
}

Response:
{
    "success": true,
    "message": "Booking rejected"
}
"""

"""
PUT /api/v1/bookings/{id}/complete
Mark booking as completed (Professional only)

Request:
{
    "completion_notes": "string (optional)"
}

Response:
{
    "success": true,
    "booking": {...}
}
"""

# ============================================================================
# 6. REVIEWS & RATINGS
# ============================================================================

"""
POST /api/v1/reviews
Submit a review for completed booking

Request:
{
    "booking_id": int,
    "rating": int (1-5),
    "comment": "string",
    "helpful_aspects": ["string"]
}

Response:
{
    "id": int,
    "booking_id": int,
    "rating": int,
    "comment": "string",
    "created_at": "timestamp"
}
"""

"""
GET /api/v1/reviews/{professional_id}
Get all reviews for a professional

Query Parameters:
- page: int
- sort_by: "recent|helpful|rating"

Response:
{
    "reviews": [
        {
            "id": int,
            "author": "string",
            "rating": int,
            "comment": "string",
            "helpful": int,
            "unhelpful": int,
            "created_at": "timestamp"
        }
    ],
    "average_rating": float,
    "total_reviews": int
}
"""

# ============================================================================
# 7. PAYMENTS
# ============================================================================

"""
POST /api/v1/payments/initiate
Initiate payment for booking

Request:
{
    "booking_id": int,
    "payment_method": "credit_card|debit_card|upi|wallet",
    "amount": float
}

Response:
{
    "transaction_id": "string",
    "payment_url": "string (for card/wallet)",
    "client_secret": "string (for Stripe)",
    "status": "pending"
}
"""

"""
POST /api/v1/payments/verify
Verify payment completion

Request:
{
    "transaction_id": "string",
    "payment_token": "string"
}

Response:
{
    "success": true,
    "booking_id": int,
    "transaction_id": "string",
    "receipt": {...}
}
"""

"""
GET /api/v1/payments/history
Get user payment history

Response:
{
    "transactions": [
        {
            "id": int,
            "booking_id": int,
            "amount": float,
            "method": "string",
            "status": "completed|failed|pending",
            "created_at": "timestamp"
        }
    ]
}
"""

# ============================================================================
# 8. ADMIN DASHBOARD & ANALYTICS
# ============================================================================

"""
GET /api/v1/admin/dashboard
Get admin dashboard metrics

Response:
{
    "total_users": int,
    "total_customers": int,
    "total_professionals": int,
    "total_bookings": int,
    "completed_bookings": int,
    "total_revenue": float,
    "average_rating": float,
    "week_bookings": int,
    "week_revenue": float
}
"""

"""
GET /api/v1/admin/analytics
Get comprehensive analytics

Query Parameters:
- from_date: date
- to_date: date
- metric: "bookings|revenue|users|ratings"

Response:
{
    "charts": {
        "daily_bookings": [...],
        "revenue_trend": [...],
        "user_growth": [...],
        "service_popularity": [...]
    },
    "insights": {
        "trending_services": [...],
        "top_professionals": [...],
        "customer_insights": {...}
    }
}
"""

"""
GET /api/v1/admin/data-mining/insights
Get ML-powered insights (Admin only)

Response:
{
    "predicted_demand": [...],
    "customer_segments": [...],
    "churn_risk_customers": [...],
    "professional_recommendations": [...]
}
"""

# ============================================================================
# 9. NOTIFICATIONS
# ============================================================================

"""
GET /api/v1/notifications
Get user notifications

Query Parameters:
- unread_only: boolean (default: false)
- page: int

Response:
{
    "notifications": [
        {
            "id": int,
            "type": "booking|review|message|promotion",
            "title": "string",
            "message": "string",
            "action_url": "string (optional)",
            "is_read": boolean,
            "created_at": "timestamp"
        }
    ]
}
"""

"""
POST /api/v1/notifications/{id}/mark-read
Mark notification as read

Response:
{
    "success": true
}
"""

# ============================================================================
# 10. FAVORITES / SAVED
# ============================================================================

"""
POST /api/v1/saved/add
Save service or professional

Request:
{
    "type": "service|professional",
    "item_id": int
}

Response:
{
    "success": true,
    "saved_id": int
}
"""

"""
GET /api/v1/saved
Get user's saved items

Response:
{
    "saved_services": [...],
    "saved_professionals": [...]
}
"""

"""
DELETE /api/v1/saved/{id}
Remove from saved

Response:
{
    "success": true
}
"""


# ============================================================================
# ERROR RESPONSES
# ============================================================================

"""
Standard Error Response Format:

{
    "success": false,
    "error": {
        "code": "string (INVALID_INPUT|UNAUTHORIZED|NOT_FOUND|SERVER_ERROR)",
        "message": "string",
        "details": {...} (optional)
    }
}

HTTP Status Codes:
- 200: Success
- 201: Created
- 400: Bad Request
- 401: Unauthorized
- 403: Forbidden
- 404: Not Found
- 500: Server Error
"""
