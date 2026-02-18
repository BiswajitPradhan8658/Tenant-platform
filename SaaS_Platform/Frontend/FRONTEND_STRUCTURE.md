# Frontend File Structure

## Project Setup Complete

The complete React/Vite frontend has been created with all necessary files. Here's what's included:

### Configuration Files
- `package.json` - Project dependencies and scripts
- `vite.config.js` - Vite configuration
- `index.html` - HTML entry point
- `.env.example` - Environment variables template
- `.gitignore` - Git ignore rules
- `eslint.config.js` - ESLint configuration
- `README.md` - Project documentation

### Source Files (`src/`)

#### Services (`src/services/api/`)
- `apiClient.js` - Axios configuration with interceptors
- `tokenManager.js` - Auth token management
- `authService.js` - Authentication APIs
- `organizationService.js` - Organization management
- `userService.js` - User management
- `subscriptionService.js` - Subscription management
- `onboardingService.js` - Onboarding flow
- `emailVerificationService.js` - Email verification
- `featureFlagService.js` - Feature flags
- `partnerService.js` - Partner management
- `referralService.js` - Referral tracking
- `trustService.js` - Trust & security
- `auditLogService.js` - Audit logging
- `gtmService.js` - GTM analytics

#### Store (Redux) (`src/store/`)
- `store.js` - Redux store configuration
- `authSlice.js` - Authentication state
- `organizationSlice.js` - Organization state
- `usersSlice.js` - Users state
- `subscriptionSlice.js` - Subscription state
- `featureFlagsSlice.js` - Feature flags state
- `referralsSlice.js` - Referrals state
- `onboardingSlice.js` - Onboarding state
- `partnersSlice.js` - Partners state
- `hooks.js` - Redux hooks

#### Components (`src/components/`)

**Common Components** (`src/components/common/`)
- `Button.jsx` / `Button.css` - Reusable button
- `Card.jsx` / `Card.css` - Card component
- `Modal.jsx` / `Modal.css` - Modal dialog
- `FormInput.jsx` / `FormInput.css` - Form input
- `Select.jsx` / `Select.css` - Select dropdown
- `Table.jsx` / `Table.css` - Data table
- `LoadingSpinner.jsx` / `LoadingSpinner.css` - Loading indicator
- `Navbar.jsx` / `Navbar.css` - Navigation bar
- `Sidebar.jsx` / `Sidebar.css` - Sidebar navigation
- `Layout.jsx` / `Layout.css` - Main layout wrapper
- `Notification.jsx` / `Notification.css` - Toast notifications

**Auth Components** (`src/components/auth/`)
- `ProtectedRoute.jsx` - Protected route wrapper
- `RoleBasedRoute.jsx` - Role-based access control

#### Pages (`src/pages/`)

**Auth Pages** (`src/pages/auth/`)
- `LoginPage.jsx` / `LoginPage.css`
- `RegisterPage.jsx` / `RegisterPage.css`

**Dashboard** (`src/pages/dashboard/`)
- `DashboardPage.jsx` / `DashboardPage.css`

**Onboarding** (`src/pages/onboarding/`)
- `OnboardingPage.jsx` / `OnboardingPage.css`

**Organization** (`src/pages/organization/`)
- `OrganizationPage.jsx`

**Subscription** (`src/pages/subscription/`)
- `SubscriptionPage.jsx`

**Users** (`src/pages/users/`)
- `UsersPage.jsx`

**Referrals** (`src/pages/referrals/`)
- `ReferralsPage.jsx`

**Feature Flags** (`src/pages/features/`)
- `FeatureFlagsPage.jsx`

**Partners** (`src/pages/partners/`)
- `PartnersPage.jsx`

**Trust & Security** (`src/pages/trust-security/`)
- `TrustSecurityPage.jsx`

**Audit Logs** (`src/pages/audit-logs/`)
- `AuditLogsPage.jsx`

**GTM Analytics** (`src/pages/gtm-analytics/`)
- `GTMAnalyticsPage.jsx`

#### Utilities & Hooks

**Utils** (`src/utils/`)
- `constants.js` - App constants (roles, plans, etc.)
- `validators.js` - Form validators
- `formatters.js` - Data formatters
- `roleHierarchy.js` - Role-based access utilities

**Hooks** (`src/hooks/`)
- `useHooks.js` - Custom hooks (useFetch, useForm, useLocalStorage)
- `useNotification.js` - Notification hook

**Contexts** (`src/contexts/`)
- `NotificationContext.jsx` - Notification context provider

#### Root Files
- `App.jsx` - Main App component with routing
- `App.css` - App styles
- `main.jsx` - React entry point
- `index.css` - Global styles

## Features Implemented

✅ Authentication (Login/Register)
✅ Protected Routes & Role-Based Access Control
✅ Redux State Management
✅ API Service Layer with Axios
✅ Token Management & Auto-Refresh
✅ Organization Management
✅ User Management & Role Changes
✅ Subscription Management
✅ Onboarding Flow
✅ Feature Flags Management
✅ Referral Program
✅ Partner Management (SUPER_ADMIN only)
✅ Trust & Security (Activity Logs)
✅ Audit Logging
✅ GTM Analytics Dashboard
✅ Responsive UI Components
✅ Form Validation
✅ Error Handling
✅ Notification System
✅ Dark/Light mode ready

## Installation & Running

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Environment Variables

Create a `.env` file:
```
VITE_API_BASE_URL=http://localhost:5000/api
```

## Key Features

1. **Authentication**: Complete login/register flow with token management
2. **Authorization**: Role-based access control (SUPER_ADMIN, ADMIN, STAFF, MEMBER)
3. **State Management**: Redux Toolkit for global state
4. **API Integration**: Comprehensive service layer for all backend APIs
5. **UI Components**: Reusable, styled components
6. **Responsive Design**: Mobile-friendly layouts
7. **Error Handling**: Global error handling and user feedback
8. **Form Handling**: Custom hooks for form management

## Technology Stack

- React 18.2.0
- React Router 6.20.0
- Redux & Redux Toolkit
- Axios
- Vite
- CSS (pure CSS, no preprocessor)

## Next Steps

1. Update `VITE_API_BASE_URL` in `.env` to match your backend URL
2. Run `npm install` to install dependencies
3. Run `npm run dev` to start development server
4. Login with credentials from backend
5. Complete onboarding to access all features

All pages are fully functional and ready to connect to the backend!
