# SaaS Platform Backend

Enterprise-grade multi-tenant SaaS backend with advanced authentication, subscription management, referral tracking, and go-to-market analytics.

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **ORM**: Prisma
- **Database**: PostgreSQL
- **Authentication**: JWT (Access + Refresh tokens)
- **Validation**: Zod
- **Password Hashing**: bcrypt

## Project Structure

```
Backend/
├── server.js              # Application entry point
├── src/
│   ├── app.js            # Express app configuration
│   ├── config/           # Centralized configuration
│   │   ├── config.js     # Environment variables & settings
│   │   └── prismaClient.js  # Prisma client singleton
│   ├── controllers/      # Request handlers
│   │   ├── authController.js
│   │   ├── organizationController.js
│   │   ├── userController.js
│   │   ├── subscriptionController.js
│   │   ├── partnerController.js
│   │   ├── onboardingController.js
│   │   ├── featureFlagController.js
│   │   ├── referralController.js
│   │   ├── trustController.js
│   │   ├── auditLogController.js
│   │   ├── emailVerificationController.js
│   │   └── gtmController.js
│   ├── services/        # Business logic
│   │   ├── userService.js
│   │   ├── organizationService.js
│   │   ├── subscriptionService.js
│   │   ├── partnerService.js
│   │   ├── onboardingService.js
│   │   ├── featureFlagService.js
│   │   ├── referralService.js
│   │   ├── auditLogService.js
│   │   └── emailVerificationService.js
│   ├── routes/         # API endpoints
│   │   ├── authRoutes.js
│   │   ├── organizationRoutes.js
│   │   ├── userRoutes.js
│   │   ├── subscriptionRoutes.js
│   │   ├── partnerRoutes.js
│   │   ├── onboardingRoutes.js
│   │   ├── featureFlagRoutes.js
│   │   ├── referralRoutes.js
│   │   ├── trustRoutes.js
│   │   ├── auditLogRoutes.js
│   │   ├── emailVerificationRoutes.js
│   │   ├── gtmRoutes.js
│   │   └── protectedRoutes.js
│   ├── middlewares/    # Express middlewares
│   │   ├── authMiddleware.js
│   │   ├── errorHandler.js
│   │   ├── auditLoggingMiddleware.js
│   │   ├── securityMiddleware.js
│   │   ├── featureFlagMiddleware.js
│   │   ├── roleMiddleware.js
│   │   ├── organizationOwnershipMiddleware.js
│   │   ├── adminAuthorizationMiddleware.js
│   │   └── validateRequest.js
│   ├── validators/     # Input validation schemas
│   │   └── authValidator.js
│   ├── utils/          # Utility functions
│   │   ├── asyncHandler.js   # Async error wrapper
│   │   └── roleHierarchy.js  # Role-based access control
│   └── prisma/         # Data models
│       ├── schema.prisma
│       └── migrations/
├── package.json
├── .env                # Environment variables
└── .env.example        # Environment template
```

## Database Schema

### Core Models

**Organization** - Multi-tenant container
- id, name, country, currency, timezone, language, compliance settings
- Relations: users, subscriptions, partner ecosystem, onboarding status, referrals

**User** - System users
- id, name, email, password (hashed), role, organizationId
- Roles: SUPER_ADMIN, ADMIN, STAFF, USER
- Email verification support

**Plan & Subscription** - Pricing tiers
- Plans: FREE, PRO, ENTERPRISE
- Subscription status: ACTIVE, TRIAL, CANCELLED
- Supports monthly and yearly pricing

**Partner Ecosystem**
- Partner: commission-based partners
- PartnerOrganization: many-to-many relationship with organizations

**Onboarding** - Customer journey tracking
- Steps: SIGNUP → PROFILE_SETUP → TEAM_INVITE → PLAN_SELECTED → COMPLETED

**Referral** - User acquisition tracking
- Referral codes with unique generation
- Reward status: PENDING, COMPLETED, FAILED
- Prevents duplicate and self-referrals

**Feature Flags** - Gradual feature rollout by region and country
- Global enable/disable with country-level targeting
- Enabled and disabled country lists
- Rollout regions support

**Audit Logs** - Compliance and security tracking
- Organization, user, action type, metadata
- Actions: LOGIN, REGISTER, ORGANIZATION_UPDATE, SUBSCRIPTION_CHANGE, etc.

## Core Features

### 1. Authentication & Authorization

**Authentication Flow**:
- Email + Password registration with email verification
- JWT-based authentication (access + refresh tokens)
- Refresh token rotation for security
- Support for referral code in registration

**Authorization**:
- Role-based access control (RBAC)
- Organization-based ownership checks
- Feature-level access control via middleware
- SUPER_ADMIN bypass for feature flags

**Endpoints**:
```
POST /api/auth/register          # Register with optional referral code
POST /api/auth/login             # Login
POST /api/auth/refresh           # Refresh access token
```

### 2. Organization Management

**Multi-Tenant Architecture**:
- Each organization is isolated
- Users belong to exactly one organization
- Organization owner (Admin) manages users and settings
- Country-based feature flag targeting

**Endpoints**:
```
GET  /api/organizations          # List organizations (SUPER_ADMIN)
POST /api/organizations          # Create organization
GET  /api/organizations/:id      # Get organization details
PUT  /api/organizations/:id      # Update organization
```

### 3. User Management

**User Roles & Permissions**:
- SUPER_ADMIN: Full system access
- ADMIN: Organization admin with full control
- STAFF: Limited staff access
- USER: Regular user with basic access

**Endpoints**:
```
GET  /api/users                         # List organization users
POST /api/users                         # Create user (Admin)
GET  /api/users/:id                     # Get user details
PUT  /api/users/:id                     # Update user
DELETE /api/users/:id                   # Delete user
POST /api/users/:id/change-role         # Change role (Admin)
```

### 4. Subscription & Billing

**Subscription Management**:
- Support for multiple pricing plans (FREE, PRO, ENTERPRISE)
- Trial and active subscription states
- Automatic subscription tracking

**Endpoints**:
```
GET  /api/subscription                  # Get organization subscription
POST /api/subscription                  # Create subscription
PUT  /api/subscription/:id              # Update subscription
POST /api/subscription/:id/cancel       # Cancel subscription
```

### 5. Partner Ecosystem

**Partner Integration**:
- Commission-based partner model
- Partner onboarding tracking
- Performance monitoring

**Endpoints**:
```
GET  /api/partners                      # List partners
POST /api/partners                      # Create partner (SUPER_ADMIN)
PUT  /api/partners/:id                  # Update partner
GET  /api/partners/:id/organizations    # Partner's organizations
```

### 6. Onboarding System

**Structured Onboarding**:
- Step-by-step progress tracking
- Prevents skipping steps
- Completion verification

**Endpoints**:
```
GET  /api/onboarding/:orgId             # Get onboarding status
POST /api/onboarding/:orgId/step        # Update step
```

### 7. Feature Flags & GTM Analytics

**Feature Management**:
- Country-level feature targeting
- Dynamic enable/disable
- Audit trail for changes

**GTM Analytics** (SUPER_ADMIN only):
- Region metrics: Organizations by country/plan
- Referral metrics: Referral performance with completion rates
- Dashboard: Quick summary of key stats

**Endpoints**:
```
GET  /api/features/check/:featureName   # Check feature status
GET  /api/features                      # List all features
POST /api/features                      # Create feature
PUT  /api/features/:id                  # Update feature
DELETE /api/features/:id                # Delete feature
POST /api/features/:id/enable           # Enable feature
POST /api/features/:id/disable          # Disable feature
POST /api/features/:id/countries        # Manage country targeting

GET  /api/gtm/region-metrics            # Get region metrics
GET  /api/gtm/referrals                 # Get referral metrics
GET  /api/gtm/dashboard                 # Get dashboard summary
```

### 8. Referral Tracking

**Referral System**:
- Unique code generation (REF-{orgId}-{timestamp}-{random})
- Registration integration
- Reward status tracking (PENDING, COMPLETED, FAILED)
- Prevents self-referrals and duplicates

**Endpoints**:
```
POST /api/referrals/generate            # Generate referral code
GET  /api/referrals/validate/:code      # Validate code
GET  /api/referrals/made                # Get referrals made
GET  /api/referrals/received            # Get referrals received
GET  /api/referrals/stats               # Get statistics
POST /api/referrals/:code/complete      # Mark reward complete
POST /api/referrals/:code/fail          # Mark reward failed
```

### 9. Email Verification

**Email Validation**:
- Token-based email verification
- Expiring verification links
- Resend verification option

**Endpoints**:
```
POST /api/email-verification/send       # Send verification email
POST /api/email-verification/verify     # Verify email with token
POST /api/email-verification/resend     # Resend verification
```

### 10. Trust & Security

**Security Features**:
- Email verification requirement
- Active subscription check
- Organization ownership validation
- Comprehensive audit logging

**Endpoints**:
```
POST /api/trust/report-issue            # Report security issue
GET  /api/trust/issues                  # Get reported issues (SUPER_ADMIN)
```

### 11. Audit Logging

**Compliance Tracking**:
- All operations logged with timestamp
- User and organization context
- Metadata for detailed context
- Analysis by action type

**Audit Log Actions**:
- LOGIN, REGISTER, LOGOUT
- ORGANIZATION_CREATED, ORGANIZATION_UPDATED
- USER_CREATED, USER_UPDATED, USER_DELETED
- ROLE_CHANGED
- SUBSCRIPTION_CREATED, SUBSCRIPTION_UPDATED, SUBSCRIPTION_CANCELLED
- FEATURE_ENABLED, FEATURE_DISABLED
- PARTNER_ONBOARDED
- REFERRAL_CODE_GENERATED, REFERRAL_CREATED, REFERRAL_REWARD_*

**Endpoints**:
```
GET  /api/audit-logs                  # Get organization audit logs
GET  /api/audit-logs/:id              # Get specific log
POST /api/audit-logs/stats            # Get audit log statistics
```

## Setup & Configuration

### Prerequisites
- Node.js 16+
- PostgreSQL 12+
- npm or yarn

### Installation

1. **Clone and install dependencies**:
```bash
npm install
```

2. **Configure environment**:
```bash
cp .env.example .env
# Edit .env with your PostgreSQL connection and JWT secrets
```

3. **Generate Prisma client**:
```bash
npx prisma generate
```

4. **Run database migrations**:
```bash
npx prisma migrate dev
```

5. **Start server**:
```bash
npm run dev        # Development with hot reload
npm start          # Production
```

Server runs on `http://localhost:3000`

## Environment Variables

```dotenv
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/saas_db"

# JWT Configuration
JWT_SECRET="your_jwt_secret_key"
REFRESH_TOKEN_SECRET="your_refresh_token_secret_key"

# Server
NODE_ENV="development"  # or "production"
PORT=3000
```

## API Authentication

All protected endpoints require JWT token in Authorization header:

```
Authorization: Bearer <access_token>
```

**Token Generation**:
- Access token: 1 hour expiration
- Refresh token: 7 days expiration
- Use refresh endpoint to get new access token

## Key Design Patterns

### 1. Error Handling
- Centralized error handler middleware
- Consistent JSON error responses
- Stack traces in development only

### 2. Async Operations
- Global async error wrapper
- No try-catch boilerplate in controllers

### 3. Data Validation
- Zod schema validation
- Request validation middleware
- Type-safe input

### 4. Service Layer
- Separation of concerns: Controllers → Services → Database
- Services handle business logic
- Controllers handle HTTP concerns

### 5. Middleware Chain
- Authentication → Authorization → Feature Flags → Business Logic
- Role and organization checks built-in
- Audit logging at middleware level

## Security Features

✅ **Password Security**: bcrypt hashing with salt rounds  
✅ **Token Security**: JWT with separate secrets for access/refresh tokens  
✅ **CORS Protection**: Configured for origin validation  
✅ **Input Validation**: Zod schema validation on all inputs  
✅ **Role-Based Access**: Granular permission control  
✅ **Organization Isolation**: Users confined to their organization  
✅ **Audit Trail**: Complete action logging for compliance  
✅ **Email Verification**: Required for account security  

## Production Readiness

### Database
- ✅ Migrations versioned and tracked
- ✅ Indexes on frequently queried fields
- ✅ Cascade delete rules for data integrity
- ✅ Unique constraints on sensitive fields

### Configuration
- ✅ Environment-based configuration
- ✅ No hardcoded secrets in code
- ✅ Config validation on startup

### Monitoring
- ✅ Comprehensive audit logging
- ✅ Error logging with context
- ✅ Structured JSON responses
- ✅ Request metadata tracking

### Scalability
- ✅ Horizontal scaling ready
- ✅ Stateless authentication (JWT)
- ✅ Database connection pooling via Prisma
- ✅ Organized service layer for caching opportunities

## Testing Recommendations

### Unit Tests
- Service layer functions
- Validation functions
- Utility functions

### Integration Tests
- API endpoints with various roles
- Database transactions
- Multi-tenant isolation

### Test Areas
- Authentication (login, registration, token refresh)
- Authorization (role-based access)
- Feature flags (country-level targeting)
- Referral system (code generation, validation)
- Subscription flow
- Audit logging
- Email verification

## Future Enhancements

1. **Rate Limiting**: Prevent API abuse
2. **Caching Layer**: Redis for performance
3. **Background Jobs**: Queue system for async tasks
4. **OAuth Integration**: Third-party authentication
5. **API Versioning**: v2 endpoint support
6. **GraphQL**: Alternative to REST API
7. **Webhook Support**: Event-driven integrations
8. **Two-Factor Authentication**: Enhanced security
9. **Payment Gateway**: Razorpay/Stripe integration
10. **Advanced Analytics**: Detailed usage metrics
11. **Template System**: Email templates
12. **Soft Deletes**: Data recovery support

## Support & Contribution

For issues or enhancements, contact the development team.

---

**Version**: 1.0.0  
**Last Updated**: February 2026  
**Environment**: Production-ready
