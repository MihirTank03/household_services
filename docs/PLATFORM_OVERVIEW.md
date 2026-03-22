# HomeServe - Household Services Platform
## Complete Platform Overview & Architecture

---

## Executive Summary

HomeServe is a modern, scalable household services marketplace inspired by Urban Company. The platform connects customers seeking home services with verified professionals offering services like cleaning, plumbing, electrical work, and more. The redesign emphasizes:

- **Modern UI/UX**: Clean, professional design using purple (#8f4ef8) and orange (#ff7c2e) brand colors
- **AI-Powered Recommendations**: ML-based service suggestions and customer segmentation
- **Multi-Role Support**: Customers, Professionals, and Admin users with distinct dashboards
- **Scalable Architecture**: Microservices-ready with comprehensive API structure
- **Data-Driven Insights**: Analytics and business intelligence for platform growth

---

## Platform Architecture

### Technology Stack

**Frontend:**
- Framework: Next.js 16.1.6 with React 19.2.3
- Styling: Tailwind CSS 3.x with custom design system
- Components: 50+ pre-built UI components (Radix UI primitive)
- Forms: React Hook Form with Zod validation
- Type Safety: TypeScript strict mode

**Backend:**
- Framework: Flask with SQLAlchemy ORM
- Authentication: JWT tokens with role-based access control (RBAC)
- Database: PostgreSQL/SQLite with 6 core models
- Task Queue: Celery for async operations (recommendations, notifications)
- Caching: Redis for session management and recommendations cache

**ML/Data Mining:**
- Scikit-learn: Collaborative filtering & clustering algorithms
- Pandas/NumPy: Data manipulation and analysis
- TensorFlow (Optional): Deep learning for advanced recommendations
- Training: Weekly model retraining with fresh booking data

**Infrastructure:**
- Deployment: Docker + Kubernetes ready
- CDN: CloudFlare for static asset delivery
- Storage: AWS S3 / Google Cloud Storage for service images
- Monitoring: New Relic / DataDog for APM

---

## Core User Journeys

### Customer Journey
1. **Discovery**
   - Browse services by category (8 main categories)
   - Search with filters (price, rating, availability)
   - View personalized recommendations ("For You" section)
   - Filter by verified professionals, ratings (4.5+), response time

2. **Service Selection**
   - View comprehensive service details page
   - Compare multiple professionals offering same service
   - Read customer reviews (sorted by recent/helpful/rating)
   - See service packages with pricing and inclusions

3. **Booking**
   - Select package (3-tier pricing: Basic/Standard/Premium)
   - Choose preferred professional
   - Pick date & time from availability calendar
   - Enter delivery address with location picker
   - Review total price with transparent breakdown
   - Secure payment with multiple options

4. **Service Delivery**
   - Real-time tracking (professional location on map)
   - In-app chat with professional
   - Emergency support hotline (24/7)
   - Post-service rating and review submission

5. **Post-Service**
   - Rate professional (1-5 stars with text review)
   - Request re-service if unsatisfied (satisfaction guarantee)
   - Access booking history and invoices
   - Loyalty rewards and referral bonuses

### Professional Journey
1. **Onboarding**
   - Profile creation with service categories
   - Document verification (ID, certifications, insurance)
   - Background check completion
   - Service rate setting and package creation
   - Availability calendar setup (recurring + special)

2. **Job Management**
   - Receive booking notifications (push, SMS, email)
   - Accept/reject/propose alternative time
   - Track earnings (daily, weekly, monthly breakdown)
   - Manage availability and schedule
   - View customer reviews and ratings

3. **Performance**
   - Performance dashboard (completion rate, rating, response time)
   - Monthly payouts with transparent breakdown
   - Incentive programs for high-quality work
   - Promotion opportunities to earn badges

4. **Communication**
   - In-app chat with customers
   - Automated reminders before bookings
   - Review responses and reputation management

### Admin Journey
1. **Platform Monitoring**
   - Real-time metrics dashboard (users, professionals, bookings, revenue)
   - Daily/weekly/monthly trend analysis
   - Geographic heat maps of service demand
   - Churn prediction and retention alerts

2. **User Management**
   - Search and filter users (customers, professionals)
   - Suspend/verify accounts
   - Manage complaints and disputes
   - Analytics on user behavior

3. **Data Mining Insights**
   - Service demand predictions for inventory planning
   - Customer segmentation (high-value, at-risk, dormant)
   - Peak time analysis and surge pricing recommendations
   - Professional performance analytics

4. **Business Operations**
   - Payment reconciliation and settlement
   - Service category management
   - Promotional campaigns and discounts
   - Partner communications

---

## File Structure & Completed Components

### Frontend Pages (7 Core Pages)

#### 1. Landing Page (`/app/home/page.tsx`)
**Sections:**
- Hero section with floating search bar and prominent CTAs
- Service categories grid (8 categories: Cleaning, Plumbing, Electrical, etc.)
- AI recommendations carousel ("Recommended For You")
- Trending services section with badges
- Top professionals showcase
- Platform features (4 benefits with icons)
- How it works (4-step visual process)
- Customer testimonials (3 verified reviews)
- Final CTA section with app download

**Components Used:**
- SearchFilters component (floating)
- RecommendationCarousel component
- ServiceCard components
- Custom gradient backgrounds

#### 2. Services Browse Page (`/app/services/browse/page.tsx`)
**Features:**
- Left sidebar with advanced filters
  - Price range slider (₹0-₹5000)
  - Minimum rating filter (3-5 stars)
  - Service availability filter
  - Verified professionals toggle
- Sort options (Popular, Price Low→High, Highest Rated, Newest)
- Grid/List view toggle
- 8 mock services with varied pricing/ratings
- Responsive 3-column grid
- Dynamic filter badge display
- Service count and category badges

**Components Used:**
- SearchFilters component
- ServiceCard components (multiple variants)
- Badge component for filters

#### 3. Service Details Page (`/app/services/[id]/page.tsx`)
**Sections:**
- Hero section with service images and rating
- Package selection (3 pricing tiers with "Most Popular" badge)
- Package details breakdown (what's included)
- Professional selection cards (verify badge, stats, availability)
- Customer reviews section (4 reviews with helpful voting)
- FAQ accordion (5 common questions)
- Sticky booking summary sidebar
- HomeServe guarantee trust card

**Interactive Features:**
- Select package → updates total price
- Select professional → shows in summary
- Sort reviews (recent/helpful/highest/lowest)
- Helpful voting on reviews
- Date picker for booking

#### 4. Booking Page (`/app/booking/page.tsx`) - PLACEHOLDER
**Planned Multi-Step Flow:**
- Step 1: Service + Package selection
- Step 2: Date & time picker with availability
- Step 3: Professional selection or AI-matched recommendation
- Step 4: Address entry with map location picker
- Step 5: Special instructions/notes
- Step 6: Payment method selection
- Step 7: Order confirmation with booking number

#### 5. Customer Dashboard Page (`/app/dashboard/customer/page.tsx`) - PLACEHOLDER
**Sections:**
- Upcoming bookings (next 7 days)
- Booking history with filters
- Saved professionals (favorites)
- Quick stats (total bookings, spent, rating given)
- "Recommended For You" recommendations
- Quick book new service button

#### 6. Professional Dashboard Page (`/app/dashboard/professional/page.tsx`) - PLACEHOLDER
**Sections:**
- New service requests (pending bookings)
- Availability calendar (week/month view)
- Upcoming & past bookings
- Earnings summary (total/month/week)
- Reviews and ratings analytics
- Performance metrics

#### 7. Admin Dashboard Page (`/app/dashboard/admin/page.tsx`) - PLACEHOLDER
**Sections:**
- Key metrics cards (users, professionals, revenue, bookings)
- Charts (daily bookings, revenue trend, user growth)
- User management table
- Data mining insights section
- Recent activity log

### Reusable Components

#### Design System (`/lib/design-system.ts`)
- **Colors:** Primary (purple), Accent (orange), Secondary (teal), Neutral (grays)
- **Typography:** DM Sans (headings), Inter (body)
- **Spacing:** 7-level scale (8px-64px)
- **Shadows:** 5 elevation levels
- **Transitions:** 3 speeds (150ms-300ms)
- **Breakpoints:** Mobile, Tablet, Desktop, Wide

#### Marketplace Components (`/components/marketplace/service-cards.tsx`)
- `ServiceCard`: Displays service with image, price, rating, book button
- `ProviderCard`: Professional profile with stats and verification badge
- `RecommendationCarousel`: Horizontal scrollable recommendations
- `RatingDisplay`: Star rating component with review count

#### Search & Filter Components (`/components/marketplace/search-filters.tsx`)
- `SearchFilters`: Main search bar + expandable filter panel
- `CategoryGrid`: 8-service category grid with icons
- `BookingWidget`: Sticky sidebar for date/time/price selection

#### UI Components (50+ from Radix UI)
- Core: `button`, `card`, `badge`, `input`, `label`, `select`
- Complex: `dialog`, `drawer`, `dropdown-menu`, `sheet`, `sidebar`
- Forms: `form`, `checkbox`, `radio-group`, `switch`, `textarea`
- Data: `table`, `pagination`, `scroll-area`
- Feedback: `alert`, `dialog`, `toast`, `tooltip`
- Navigation: `tabs`, `breadcrumb`, `navigation-menu`, `menubar`

---

## API Structure

### Authentication Endpoints
```
POST   /api/auth/register        - User registration
POST   /api/auth/login           - User login (returns JWT)
POST   /api/auth/logout          - User logout
GET    /api/auth/profile         - Get current user profile
PUT    /api/auth/profile         - Update user profile
POST   /api/auth/refresh-token   - Refresh JWT token
```

### Services Browse Endpoints
```
GET    /api/services             - List all services with filters
GET    /api/services/:id         - Get service details
GET    /api/services/search      - Search services by query
GET    /api/services/category/:cat - Get services by category
```

### AI Recommendations Endpoints
```
GET    /api/recommendations/for-you     - Personalized recommendations
GET    /api/recommendations/trending    - Trending services
GET    /api/recommendations/similar/:id - Similar to specific service
```

### Professionals Endpoints
```
GET    /api/professionals               - List all professionals with filters
GET    /api/professionals/:id           - Get professional profile & reviews
GET    /api/professionals/:id/availability - Get availability calendar
PUT    /api/professionals/me/profile    - Update professional profile
PUT    /api/professionals/me/availability - Update availability
```

### Booking Endpoints
```
POST   /api/bookings              - Create booking
GET    /api/bookings              - List user's bookings
GET    /api/bookings/:id          - Get booking details
PUT    /api/bookings/:id/confirm  - Confirm booking
PUT    /api/bookings/:id/cancel   - Cancel booking
PUT    /api/bookings/:id/complete - Mark complete
POST   /api/bookings/:id/accept   - Professional accepts
POST   /api/bookings/:id/reject   - Professional rejects
```

### Reviews Endpoints
```
POST   /api/reviews               - Submit review
GET    /api/reviews/professional/:id - Get reviews for professional
PUT    /api/reviews/:id           - Edit review
DELETE /api/reviews/:id           - Delete review
```

### Payment Endpoints
```
POST   /api/payments/initiate     - Start payment process
POST   /api/payments/verify       - Verify payment completion
GET    /api/payments/history      - Payment history
```

### Notifications Endpoints
```
GET    /api/notifications         - Get user notifications
PUT    /api/notifications/:id/read - Mark as read
DELETE /api/notifications/:id     - Delete notification
```

### Admin Endpoints
```
GET    /api/admin/metrics         - Platform metrics
GET    /api/admin/users           - User management
GET    /api/admin/professionals   - Professional management
GET    /api/admin/analytics       - Analytics dashboard
GET    /api/admin/insights        - ML insights
```

---

## ML/Data Mining Features

### 1. Personalized Recommendations
**Algorithm:** Collaborative Filtering (Matrix Factorization)
- Input: User booking history + ratings
- Output: Top 5 recommended services per user
- Update Frequency: Daily
- Cold Start: Content-based filtering for new users

**Implementation:** Scikit-learn TruncatedSVD
```python
user_item_matrix = bookings.pivot_table(
    index='user_id', columns='service_id', values='rating'
)
svd = TruncatedSVD(n_components=50)
user_embeddings = svd.fit_transform(user_item_matrix)
```

### 2. Customer Segmentation
**Algorithm:** K-Means Clustering + RFM Analysis
- Segments: High-value, Loyal, At-risk, New, Dormant
- Features: Recency, Frequency, Monetary value
- Output: Segment labels for targeted marketing

**RFM Metrics:**
- Recency: Days since last booking
- Frequency: Total number of bookings
- Monetary: Total spending

### 3. Churn Prediction
**Algorithm:** Random Forest Classification
- Predicts customer churn probability (0-1)
- Risk levels: High (>0.6), Medium (0.3-0.6), Low (<0.3)
- Features: Days since last booking, booking frequency, avg rating
- Re-training: Weekly with new data

### 4. Service Demand Forecasting
**Algorithm:** Linear Regression / ARIMA
- Predicts booking demand for each service
- Time horizon: 30 days ahead
- Granularity: Daily bookings
- Used for: Surge pricing, professional recruitment

### 5. Smart Professional Matching
**Scoring Algorithm:**
```
Final Score = (Expertise × 0.25) + (Rating × 0.25) + 
              (Availability × 0.20) + (Location × 0.15) + 
              (Price Match × 0.15)
```
- Factors: Service expertise, ratings, availability, distance, price
- Output: Top 3 professional recommendations
- Customization: Based on customer preferences

---

## Database Schema

### User Model
```
id, username, email, password_hash, phone, role, is_active, 
otp_code, otp_expiry, created_at, updated_at
```

### Professional Model
```
id, user_id, service_category, bio, address, rating, total_jobs,
verified, years_experience, hourly_rate, response_time, 
emergency_service, languages, certifications, insurance_number,
bank_details, created_at, updated_at
```

### Service Model
```
id, name, description, category, icon, base_price, duration_minutes,
is_featured, is_trending, avg_rating, total_bookings, created_at
```

### Booking Model
```
id, customer_id, professional_id, service_id, booking_date, 
booking_time, status, price, special_notes, location, address,
started_at, completed_at, created_at, updated_at
```

### Review Model
```
id, booking_id, customer_id, professional_id, rating, comment,
would_rebook, photos, is_verified_purchase, helpful_count,
created_at, updated_at
```

### Notification Model
```
id, user_id, message, type, is_read, action_url, 
created_at, read_at
```

---

## Design System Specifications

### Color Palette
- **Primary (Purple):** #8f4ef8
  - Used for: CTAs, links, highlights, active states
  - Conveys: Trust, professionalism, premium quality
  
- **Accent (Orange):** #ff7c2e
  - Used for: Alerts, success states, call-to-action buttons
  - Conveys: Energy, urgency, action

- **Secondary (Teal):** #20c997
  - Used for: Positive indicators, verification badges
  - Conveys: Safety, completion, progress

- **Neutral (Grays):** 50-900 scale
  - Used for: Text, backgrounds, borders, disabled states
  - 50 (nearly white) → 900 (nearly black)

### Typography
- **Headings:** DM Sans, Bold (600-700 weight)
  - H1: 3.5rem (56px), 700 weight, -0.02em letter-spacing
  - H2: 2.25rem (36px), 700 weight
  - H3: 1.875rem (30px), 600 weight
  - H4: 1.5rem (24px), 600 weight

- **Body:** Inter, Regular (400-500 weight)
  - Large: 1.125rem, 400 weight, 1.75 leading
  - Normal: 1rem, 400 weight, 1.6 leading
  - Small: 0.875rem, 400 weight, 1.5 leading

### Spacing Scale
- XS: 8px (0.5rem)
- SM: 12px (0.75rem)
- MD: 16px (1rem)
- LG: 24px (1.5rem)
- XL: 32px (2rem)
- 2XL: 48px (3rem)
- 3XL: 64px (4rem)

### Shadows
- XS: 0 1px 2px rgba(0,0,0,0.05)
- SM: 0 1px 3px rgba(0,0,0,0.1)
- MD: 0 4px 6px rgba(0,0,0,0.1)
- LG: 0 10px 15px rgba(0,0,0,0.1)
- 2XL: 0 20px 25px rgba(0,0,0,0.1)

---

## UX Improvements Over Urban Company

1. **Intelligent Recommendations**
   - AI-powered "For You" section on homepage
   - Learns from browsing, booking, and rating behavior

2. **Transparent Pricing**
   - 3-tier packages with clear inclusions
   - No hidden fees breakdown on every page

3. **Professional Showcase**
   - Side-by-side professional comparison cards
   - Quick stats (jobs done, years experience, hourly rate)

4. **Booking Simplification**
   - Single-page service details (no separate pages)
   - Sticky booking widget always visible
   - One-click booking with pre-filled details

5. **Review System**
   - Helpful voting on reviews (not just ratings)
   - Filter reviews by recency, rating, helpfulness
   - Professional response to reviews

6. **Trust Building**
   - HomeServe guarantee badge on every booking preview
   - Verified badge with visual prominence
   - 100% satisfaction guarantee messaging

7. **Real-Time Availability**
   - Calendar shows actual professional availability
   - No more "call-to-confirm" flow
   - Instant booking confirmation

8. **Data-Driven Experience**
   - Trending services section
   - Popular/trending badges on popular services
   - "Recommended For You" based on ML

---

## Deployment Architecture

### Development Environment
```
Node.js: npm run dev
Python: python run.py
Database: SQLite (localhost)
Caching: In-memory
```

### Production Environment
```
Frontend: Vercel (Next.js deployment)
Backend: AWS ECS (Docker containers)
Database: AWS RDS (PostgreSQL)
Caching: AWS ElastiCache (Redis)
Storage: AWS S3 (service images)
CDN: CloudFlare
Monitoring: New Relic
```

### CI/CD Pipeline
```
GitHub Actions triggers on:
1. Code push to main branch
2. Automated testing (Jest, Pytest)
3. Build Docker images
4. Deploy to staging environment
5. Manual approval for production
6. Deploy to production
```

---

## Performance Benchmarks (Target)

| Metric | Target | Method |
|--------|--------|--------|
| Landing Page Load | <1.5s | Image optimization, code splitting |
| Service Browse | <2s | Server-side filtering, pagination |
| Search Latency | <500ms | Elasticsearch, caching |
| Recommendation Gen | <200ms | Pre-computed embeddings |
| Availability Check | <100ms | Redis cache |
| Page TTI | <2.5s | Lazy loading, critical CSS |

---

## Success Metrics

### User Acquisition
- Goal: 10K users in 3 months
- Metrics: CAC, signup conversion rate, active users

### Engagement
- Goal: 60% of users book at least once
- Metrics: Daily active users, booking frequency, retention rate

### Professional Growth
- Goal: 500+ verified professionals in 3 months
- Metrics: Professional signup rate, service coverage, completion rate

### Platform Health
- Goal: 4.5+ average rating, 95%+ satisfaction
- Metrics: NPS score, churn rate, support tickets

### Revenue
- Goal: $50K GMV in 3 months
- Metrics: Commission revenue, CLTV, repeat booking rate

---

## Next Steps & Roadmap

### Phase 1 (Weeks 1-4): MVP Launch
- ✅ Landing page
- ✅ Service details page
- Booking flow implementation
- Customer/Professional dashboards
- Payment integration
- Admin dashboard

### Phase 2 (Weeks 5-8): Feature Expansion
- ML recommendations go live
- Real-time chat system
- Push notifications
- Professional referral program
- Subscription plans

### Phase 3 (Weeks 9-12): Optimization
- Performance improvements
- Mobile app launch (React Native)
- Analytics enhancements
- A/B testing framework
- Premium features

---

## Technical Documentation Links
- [API Structure](./API_STRUCTURE.md)
- [ML Architecture](./ML_ARCHITECTURE.md)
- [Design System](../lib/design-system.ts)
- [Component Library](../components/)

---

**Last Updated:** January 2024  
**Version:** 1.0  
**Status:** Development (MVP Phase)
