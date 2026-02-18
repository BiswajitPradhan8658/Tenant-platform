# Organization Switching Implementation Guide

Complete setup guide for implementing organization switching in your React + Tailwind SaaS dashboard.

## Components Created

### 1. AuthContext - Global State Management
**File**: `src/contexts/AuthContext.jsx`

**Features**:
- Manages user authentication state
- Stores active organization context
- Handles token lifecycle
- Provides organization switching function
- Persists auth data to localStorage
- Initializes from localStorage on app load

**Key Methods**:
- `login(data)` - Store auth data from login response
- `switchOrganization(data)` - Update token and org context
- `updateOrganizations(orgs)` - Update org list
- `logout()` - Clear all auth data
- `getAuthHeader()` - Get Bearer token for API calls

**Usage in Components**:
```jsx
import { useAuth } from '../contexts/AuthContext';

function MyComponent() {
  const { user, activeOrganization, token, switchOrganization } = useAuth();
  // ...
}
```

---

### 2. OrganizationSwitcher Component
**File**: `src/components/OrganizationSwitcher.jsx`

**Features**:
- Dropdown to select active organization
- Shows all user organizations
- Switches organization with API call
- Loading and error states
- Auto-closes on selection
- Shows checkmark on active org
- Only displays if user has multiple orgs

**Props**:
- `onOrgChange` - Callback when organization changes
  ```jsx
  onOrgChange(({ organizationId, token }) => {
    // Reload dashboard data with new organization context
  })
  ```

**Usage**:
```jsx
<OrganizationSwitcher 
  onOrgChange={handleOrganizationChange}
/>
```

---

### 3. AuthContext Hook
**File**: `src/contexts/AuthContext.jsx`

**useAuth Hook Usage**:
```jsx
import { useAuth } from '../contexts/AuthContext';

const { 
  user,                    // { id, email, role, ... }
  token,                   // JWT token
  activeOrganization,      // { id, name }
  organizations,           // [{ id, name, role }, ...]
  isAuthenticated,         // boolean
  isLoading,              // boolean
  error,                  // error message or null
  
  login,                  // (data) => { success: bool }
  switchOrganization,     // (data) => { success: bool }
  updateOrganizations,    // (orgs) => void
  logout,                 // () => void
  getAuthHeader,          // () => { Authorization: 'Bearer ...' }
  clearError              // () => void
} = useAuth();
```

---

### 4. Organization Switcher Hook
**File**: `src/hooks/useOrganizationSwitch.js`

**Features**:
- Encapsulates organization switching logic
- Handles loading and error states
- Validates authentication
- Updates global context

**Usage**:
```jsx
import { useOrganizationSwitch } from '../hooks/useOrganizationSwitch';

function MyComponent() {
  const { isLoading, error, switchOrganization, clearError } = useOrganizationSwitch();

  const handleSwitch = async (orgId) => {
    const result = await switchOrganization(orgId);
    if (result.success) {
      // Organization switched successfully
    }
  };
}
```

---

### 5. Organization Service
**File**: `src/services/organizationService.js`

**API Methods**:

```javascript
// Get user's organizations
const response = await organizationService.getMyOrganizations(token);
// Returns: { organizations: [...] }

// Switch organization
const response = await organizationService.switchOrganization(orgId, token);
// Returns: { token: string, user: {...} }

// Get organization settings
const response = await organizationService.getOrganizationSettings(orgId, token);
// Returns: { ...settings }

// Get organization members
const response = await organizationService.getOrganizationMembers(orgId, token);
// Returns: { members: [...] }

// Update organization settings
const response = await organizationService.updateOrganizationSettings(orgId, updates, token);
// Returns: updated settings
```

---

### 6. Auth Service
**File**: `src/services/authService.js`

**API Methods**:

```javascript
// Login
const response = await authService.login(email, password);
// Returns: { token, user, activeOrganizationId, organizationName, organizations }

// Signup
const response = await authService.signup(firstName, lastName, email, password, orgName);

// Get current user
const response = await authService.getCurrentUser(token);

// Refresh token
const response = await authService.refreshToken(currentToken);

// Logout
const response = await authService.logout(token);
```

---

### 7. Dashboard Layout Component
**File**: `src/components/DashboardLayout.jsx`

**Features**:
- Main dashboard wrapper
- Top navbar with org switcher
- Shows current user and organization
- Fetches organizations on mount
- Handles organization change events
- Error and loading states

**Usage**:
```jsx
<DashboardLayout>
  {/* Dashboard content here */}
</DashboardLayout>
```

---

### 8. Dashboard Page Component
**File**: `src/pages/DashboardPage.jsx`

**Features**:
- Displays organization-specific data
- Shows members list
- Shows organization settings
- Refreshes data when org changes
- Loading and error handling

**Auto-Refresh**:
Listens to 'organizationChanged' event and reloads data automatically.

---

### 9. Login Page Component
**File**: `src/pages/LoginPage.jsx`

**Features**:
- Email and password login form
- Updates global auth context
- Stores token and org context
- Error handling
- Loading state

---

## Integration Steps

### Step 1: Update App.jsx
Wrap your app with AuthProvider:

```jsx
import { AuthProvider } from './contexts/AuthContext';
import App from './components/App';

function Root() {
  return (
    <AuthProvider>
      <App />
    </AuthProvider>
  );
}

export default Root;
```

### Step 2: Add OrganizationSwitcher to Navbar
In your navbar/header component:

```jsx
import OrganizationSwitcher from '../components/OrganizationSwitcher';

function Navbar() {
  const handleOrgChange = ({ organizationId, token }) => {
    // Reload dashboard data with new organization context
    // Dispatch Redux actions or refetch data as needed
  };

  return (
    <nav>
      {/* ... navbar content ... */}
      <OrganizationSwitcher onOrgChange={handleOrgChange} />
      {/* ... more navbar content ... */}
    </nav>
  );
}
```

### Step 3: Use useAuth Hook in Components
Access auth state anywhere:

```jsx
import { useAuth } from '../contexts/AuthContext';

function MyComponent() {
  const { activeOrganization, token, user } = useAuth();

  return (
    <div>
      <h1>Welcome to {activeOrganization.name}, {user.email}</h1>
    </div>
  );
}
```

### Step 4: Refresh Data on Organization Change
Listen to organizationChanged event:

```jsx
useEffect(() => {
  const handleOrgChange = (event) => {
    const { organizationId } = event.detail;
    // Reload data for new organization
    loadDashboardData(organizationId);
  };

  window.addEventListener('organizationChanged', handleOrgChange);
  return () => window.removeEventListener('organizationChanged', handleOrgChange);
}, []);
```

Or use the onOrgChange callback in OrganizationSwitcher:

```jsx
const handleOrganizationChange = ({ organizationId, token }) => {
  // Your data refresh logic here
  loadDashboardData(organizationId);
};

<OrganizationSwitcher onOrgChange={handleOrganizationChange} />
```

---

## API Endpoints Required

Your backend must provide these endpoints:

### Authentication
- `POST /api/auth/login` - Returns token with activeOrganizationId
- `POST /api/auth/signup` - Create user and organization
- `POST /api/auth/switch-organization` - Switch active organization
- `GET /api/auth/me` - Get current user info
- `POST /api/auth/refresh` - Refresh JWT token
- `POST /api/auth/logout` - Logout user

### Organizations
- `GET /api/organizations/my` - Get user's organizations
- `GET /api/organizations/:id/settings` - Get org settings
- `GET /api/organizations/:id/members` - Get org members
- `PUT /api/organizations/:id/settings` - Update org settings

---

## Flow Diagram

```
User Login
    ↓
POST /auth/login
    ↓
Response: { token, user, activeOrganizationId, organizations }
    ↓
AuthContext.login(data)
    ↓
Store in localStorage and state
    ↓
Render Dashboard
    ↓
User clicks OrganizationSwitcher
    ↓
POST /auth/switch-organization
    ↓
Response: { token, user }
    ↓
AuthContext.switchOrganization(data)
    ↓
Update state and localStorage
    ↓
Trigger organizationChanged event
    ↓
Components listen and reload data
    ↓
Dashboard shows new organization data
```

---

## Error Handling

### Network Errors
All service methods return:
```javascript
{
  success: false,
  error: "Network error message",
  isNetworkError: true
}
```

### API Errors
```javascript
{
  success: false,
  error: "API error message",
  status: 400 // HTTP status
}
```

### Context Errors
```javascript
import { useAuth } from '../contexts/AuthContext';

function MyComponent() {
  const { error, clearError } = useAuth();

  if (error) {
    return (
      <div>
        <p>{error}</p>
        <button onClick={clearError}>Dismiss</button>
      </div>
    );
  }
}
```

---

## LocalStorage Keys

The app stores these in localStorage:

```javascript
{
  "token": "jwt-token-here",
  "user": {
    "id": "user-uuid",
    "email": "user@example.com",
    "role": "ADMIN",
    "activeOrganizationId": "org-uuid",
    "organizationRole": "ADMIN"
  },
  "activeOrganizationId": "org-uuid",
  "organizationName": "Acme Corp",
  "organizations": [
    { "id": "org-uuid-1", "name": "Acme Corp", "role": "OWNER" },
    { "id": "org-uuid-2", "name": "Dev Corp", "role": "ADMIN" }
  ]
}
```

These are automatically managed by AuthContext, no manual management needed.

---

## Environment Variables

Add to `.env`:

```env
REACT_APP_API_URL=http://localhost:5000/api
```

---

## Testing the Integration

### Test Login Flow
1. Navigate to login page
2. Enter credentials
3. Click "Sign in"
4. Check localStorage has token and org context
5. Dashboard loads with organization data

### Test Organization Switcher
1. On dashboard, click organization dropdown
2. Select different organization
3. Token updates in localStorage
4. Dashboard data refreshes for new org
5. Navbar shows new organization name

### Test Multiple Organizations
1. Login with user who belongs to multiple orgs
2. Dropdown shows all organizations
3. Click each org
4. Data refreshes for each
5. Current org shows checkmark

### Test No Logout Required
1. Switch organization while on dashboard
2. No logout required
3. Page stays loaded
4. Data refreshes automatically

---

## Troubleshooting

### "useAuth must be used within AuthProvider"
**Issue**: Component using useAuth is not wrapped in AuthProvider
**Solution**: Ensure AuthProvider wraps your entire app in main.jsx or index.js

### Organization not switching
**Issue**: orga switch fails silently
**Solution**: Check browser console for errors
Verify token is in localStorage
Check API endpoint `POST /api/auth/switch-organization` exists

### Data not refreshing after org switch
**Issue**: Dashboard data doesn't update when organization changes
**Solution**: 
1. Ensure DashboardPage has useEffect with activeOrganization dependency
2. Use onOrgChange callback in OrganizationSwitcher
3. Listen to 'organizationChanged' event

### Token missing after refresh
**Issue**: Page refresh clears authentication
**Solution**: AuthContext initializes from localStorage on mount
Check that localStorage.setItem calls are working

---

## Performance Optimizations

### Memoization
```jsx
import { useMemo, useCallback } from 'react';

const OrganizationSwitcher = ({ onOrgChange }) => {
  // Use useCallback for event handlers
  const handleSwitch = useCallback((orgId) => {
    // ...
  }, [dependencies]);

  // Use useMemo for expensive operations
  const sortedOrgs = useMemo(() => {
    return organizations.sort((a, b) => a.name.localeCompare(b.name));
  }, [organizations]);
};
```

### Lazy Loading
```jsx
import { lazy, Suspense } from 'react';

const DashboardPage = lazy(() => import('../pages/DashboardPage'));

function App() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <DashboardPage />
    </Suspense>
  );
}
```

### Stop Multiple Switch Requests
OrganizationSwitcher prevents switching to current organization:
```jsx
if (organizationId === activeOrganization?.id) {
  setIsOpen(false);
  return; // Don't make API call
}
```

---

## Next Steps

1. ✅ Copy all components to your project
2. ✅ Update App.jsx with AuthProvider
3. ✅ Update navbar to include OrganizationSwitcher
4. ✅ Test login and organization switching
5. ✅ Add data refresh logic to your dashboard pages
6. ✅ Test multi-organization flows
7. ✅ Deploy and monitor

---

**Ready to implement!** Start by wrapping your app with AuthProvider and testing the login flow.

