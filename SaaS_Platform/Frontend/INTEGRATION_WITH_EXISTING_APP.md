# Integration with Existing App.jsx

Complete guide for integrating organization switching into your existing React app with Redux and routing.

## Current App Structure

Your App.jsx uses:
- React Router for routing
- Redux with Provider store
- NotificationContext
- ProtectedRoute and RoleBasedRoute HOCs
- Multiple page components

## Integration Steps

### Step 1: Update main.jsx / index.js

Wrap your app with AuthProvider at the root level:

```jsx
// main.jsx or index.js
import React from 'react'
import ReactDOM from 'react-dom/client'
import { AuthProvider } from './contexts/AuthContext'
import App from './App.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </React.StrictMode>,
)
```

### Step 2: Update Layout Component

Add OrganizationSwitcher to your existing Layout/Navbar component:

**File**: `src/components/common/Layout.jsx`

```jsx
import OrganizationSwitcher from '../OrganizationSwitcher';
import { useAuth } from '../../contexts/AuthContext';

function Layout({ children }) {
  const { activeOrganization, user } = useAuth();

  const handleOrganizationChange = ({ organizationId, token }) => {
    console.log('Switched to organization:', organizationId);
    // Dispatch Redux actions to reload dashboard data
    // Or refetch data as needed
  };

  return (
    <div className="min-h-screen flex">
      {/* Sidebar */}
      <aside className="...">
        {/* Your sidebar content */}
      </aside>

      {/* Main Content */}
      <main className="flex-1">
        {/* Navbar */}
        <nav className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-40">
          <div className="flex justify-between items-center h-16 px-6">
            {/* Left - Logo/Title */}
            <h1>Dashboard</h1>

            {/* Center - Organization Switcher */}
            <div>
              <OrganizationSwitcher onOrgChange={handleOrganizationChange} />
            </div>

            {/* Right - User Menu */}
            <div className="flex items-center gap-4">
              {user && (
                <div className="text-right">
                  <p className="text-sm font-medium">{user.email}</p>
                  <p className="text-xs text-gray-500">{user.role}</p>
                </div>
              )}
              {/* User avatar and dropdown menu */}
            </div>
          </div>
        </nav>

        {/* Page Content */}
        <div className="p-6">
          {children}
        </div>
      </main>
    </div>
  );
}

export default Layout;
```

### Step 3: Update Redux Store (Optional)

If you want to store active organization in Redux:

**File**: `src/store/slices/organizationSlice.js`

```javascript
import { createSlice } from '@reduxjs/toolkit';

const organizationSlice = createSlice({
  name: 'organization',
  initialState: {
    activeOrganization: null,
    organizations: [],
    isLoading: false,
    error: null
  },
  reducers: {
    setActiveOrganization: (state, action) => {
      state.activeOrganization = action.payload;
    },
    setOrganizations: (state, action) => {
      state.organizations = action.payload;
    },
    setLoading: (state, action) => {
      state.isLoading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    }
  }
});

export const {
  setActiveOrganization,
  setOrganizations,
  setLoading,
  setError
} = organizationSlice.actions;

export default organizationSlice.reducer;
```

**Add to `src/store/store.js`**:

```javascript
import { configureStore } from '@reduxjs/toolkit';
import organizationReducer from './slices/organizationSlice';
// ... other imports

export const store = configureStore({
  reducer: {
    organization: organizationReducer,
    // ... other reducers
  }
});

export default store;
```

### Step 4: Update Protected Route

Update your ProtectedRoute to use AuthContext:

**File**: `src/components/auth/ProtectedRoute.jsx`

```jsx
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

function ProtectedRoute({ children }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default ProtectedRoute;
```

### Step 5: Update Dashboard Page

Add organization context to your dashboard:

**File**: `src/pages/dashboard/DashboardPage.jsx`

```jsx
import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { organizationService } from '../../services/organizationService';

function DashboardPage() {
  const { activeOrganization, token } = useAuth();
  const [dashboardData, setDashboardData] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  // Load data when organization changes
  useEffect(() => {
    if (!activeOrganization?.id || !token) return;

    const loadData = async () => {
      setIsLoading(true);
      try {
        // Fetch organization-specific data
        const [members, settings] = await Promise.all([
          organizationService.getOrganizationMembers(activeOrganization.id, token),
          organizationService.getOrganizationSettings(activeOrganization.id, token)
        ]);

        setDashboardData({
          members: members.data || [],
          settings: settings.data || {}
        });
      } catch (error) {
        console.error('Error loading dashboard data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [activeOrganization?.id, token]);

  return (
    <div>
      <h1>{activeOrganization?.name} Dashboard</h1>
      {/* Your dashboard content */}
    </div>
  );
}

export default DashboardPage;
```

### Step 6: Update Organization Page

Add org switcher functionality to organization management:

**File**: `src/pages/organization/OrganizationPage.jsx`

```jsx
import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { organizationService } from '../../services/organizationService';

function OrganizationPage() {
  const { activeOrganization, token, organizations, updateOrganizations } = useAuth();
  const [settings, setSettings] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const loadSettings = async () => {
      if (!activeOrganization?.id || !token) return;

      setIsLoading(true);
      try {
        const response = await organizationService.getOrganizationSettings(
          activeOrganization.id,
          token
        );

        if (response.success) {
          setSettings(response.data);
        }
      } finally {
        setIsLoading(false);
      }
    };

    loadSettings();
  }, [activeOrganization?.id, token]);

  const handleUpdateSettings = async (updates) => {
    setIsLoading(true);
    try {
      const response = await organizationService.updateOrganizationSettings(
        activeOrganization.id,
        updates,
        token
      );

      if (response.success) {
        setSettings(response.data);
        // Show success message
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <h1>Organization Settings</h1>
      <h2>{activeOrganization?.name}</h2>
      {/* Your settings form */}
    </div>
  );
}

export default OrganizationPage;
```

### Step 7: Update Users Page

Show users from current organization:

**File**: `src/pages/users/UsersPage.jsx`

```jsx
import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { organizationService } from '../../services/organizationService';

function UsersPage() {
  const { activeOrganization, token } = useAuth();
  const [members, setMembers] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const loadMembers = async () => {
      if (!activeOrganization?.id || !token) return;

      setIsLoading(true);
      try {
        const response = await organizationService.getOrganizationMembers(
          activeOrganization.id,
          token
        );

        if (response.success) {
          setMembers(response.data);
        }
      } finally {
        setIsLoading(false);
      }
    };

    loadMembers();
  }, [activeOrganization?.id, token]);

  return (
    <div>
      <h1>Organization Members</h1>
      {/* List members from current organization */}
    </div>
  );
}

export default UsersPage;
```

### Step 8: Update Login Page

Use AuthContext instead of Redux for auth:

**File**: `src/pages/auth/LoginPage.jsx`

```jsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { authService } from '../../services/authService';

function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const response = await authService.login(email, password);

      if (!response.success) {
        setError(response.error);
        setIsLoading(false);
        return;
      }

      const result = login(response.data);

      if (!result.success) {
        setError(result.error);
        setIsLoading(false);
        return;
      }

      // Redirect to dashboard
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="w-full max-w-md bg-white rounded-lg shadow-lg p-8">
        <h1 className="text-3xl font-bold text-center mb-8">Login</h1>

        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded text-red-700 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              disabled={isLoading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              disabled={isLoading}
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-blue-600 text-white font-medium py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {isLoading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default LoginPage;
```

## Routing Summary

Your routes will now work with AuthContext:

```jsx
// App.jsx
<Routes>
  {/* Public Routes */}
  <Route path="/login" element={<LoginPage />} />
  <Route path="/register" element={<RegisterPage />} />

  {/* Protected Routes */}
  <Route
    path="/dashboard"
    element={
      <ProtectedRoute>
        <Layout>
          <DashboardPage />
        </Layout>
      </ProtectedRoute>
    }
  />

  <Route
    path="/organization"
    element={
      <ProtectedRoute>
        <Layout>
          <OrganizationPage />
        </Layout>
      </ProtectedRoute>
    }
  />

  <Route
    path="/users"
    element={
      <ProtectedRoute>
        <RoleBasedRoute roles={['ADMIN', 'SUPER_ADMIN']}>
          <Layout>
            <UsersPage />
          </Layout>
        </RoleBasedRoute>
      </ProtectedRoute>
    }
  />

  {/* Add other routes... */}
</Routes>
```

## Data Flow

```
User Login
    ↓
LoginPage → authService.login()
    ↓
Response with token + activeOrganizationId
    ↓
AuthContext.login(data)
    ↓
localStorage + Redux (optional)
    ↓
Navigate to /dashboard
    ↓
ProtectedRoute allows access
    ↓
Layout renders with OrganizationSwitcher
    ↓
Dashboard loads data for activeOrganization
    ↓
User clicks org switcher
    ↓
OrganizationSwitcher calls organizationService.switchOrganization()
    ↓
AuthContext.switchOrganization(data)
    ↓
locale userStorage updates, Redux updates (optional)
    ↓
Dashboard triggers useEffect on activeOrganization change
    ↓
Data reloads for new organization
```

## Coexistence with Redux

You can use both AuthContext and Redux:

- **AuthContext**: Authentication, tokens, active organization
- **Redux**: Application state, dashboard data, UI state

This way:
- AuthContext handles auth persistence
- Redux handles app data and state
- They work together without conflict

Example Redux action on org switch:

```javascript
// In OrganizationSwitcher's onOrgChange callback
const dispatch = useDispatch();

const handleOrgChange = ({ organizationId, token }) => {
  dispatch(setActiveOrganization({ id: organizationId }));
  dispatch(fetchDashboardData(organizationId, token));
};
```

## Testing Integration

1. ✅ Wrap app with AuthProvider in main.jsx
2. ✅ Add OrganizationSwitcher to Layout component
3. ✅ Update ProtectedRoute to use useAuth
4. ✅ Update dashboard pages to use activeOrganization
5. ✅ Test login flow
6. ✅ Test organization switching
7. ✅ Test data refresh on org change

---

**Ready!** Follow these steps to integrate organization switching into your existing app.

