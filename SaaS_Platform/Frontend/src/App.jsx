import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Provider } from "react-redux";
import { NotificationProvider } from "./contexts/NotificationContext";
import store from "./store/store";

// Layout
import Layout from "./components/common/Layout";

// Auth Pages
import LoginPage from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import RoleBasedRoute from "./components/auth/RoleBasedRoute";

// Pages
import DashboardPage from "./pages/dashboard/DashboardPage";
import OnboardingPage from "./pages/onboarding/OnboardingPage";
import OrganizationPage from "./pages/organization/OrganizationPage";
import SubscriptionPage from "./pages/subscription/SubscriptionPage";
import UsersPage from "./pages/users/UsersPage";
import ReferralsPage from "./pages/referrals/ReferralsPage";
import FeatureFlagsPage from "./pages/features/FeatureFlagsPage";
import PartnersPage from "./pages/partners/PartnersPage";
import TrustSecurityPage from "./pages/trust-security/TrustSecurityPage";
import AuditLogsPage from "./pages/audit-logs/AuditLogsPage";
import GTMAnalyticsPage from "./pages/gtm-analytics/GTMAnalyticsPage";

// Public Pages
import IndustriesPage from "./pages/common/IndustriesPage";
import PricingPage from "./pages/common/PricingPage";
import CaseStudiesPage from "./pages/common/CaseStudiesPage";
import SocialProofPage from "./pages/common/SocialProofPage";

import { ROLES } from "./utils/constants";

function App() {
  return (
    <Provider store={store}>
      <NotificationProvider>
        <Router>
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/industries" element={<IndustriesPage />} />
            <Route path="/pricing" element={<PricingPage />} />
            <Route path="/case-studies" element={<CaseStudiesPage />} />
            <Route path="/social-proof" element={<SocialProofPage />} />

            {/* Protected Routes */}
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Layout>
                    <DashboardPage />
                  </Layout>
                </ProtectedRoute>
              }
            />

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
              path="/onboarding"
              element={
                <ProtectedRoute>
                  <Layout>
                    <OnboardingPage />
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
              path="/subscription"
              element={
                <ProtectedRoute>
                  <Layout>
                    <SubscriptionPage />
                  </Layout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/users"
              element={
                <ProtectedRoute>
                  <RoleBasedRoute requiredRole={ROLES.STAFF}>
                    <Layout>
                      <UsersPage />
                    </Layout>
                  </RoleBasedRoute>
                </ProtectedRoute>
              }
            />

            <Route
              path="/referrals"
              element={
                <ProtectedRoute>
                  <Layout>
                    <ReferralsPage />
                  </Layout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/features"
              element={
                <ProtectedRoute>
                  <RoleBasedRoute requiredRole={ROLES.ADMIN}>
                    <Layout>
                      <FeatureFlagsPage />
                    </Layout>
                  </RoleBasedRoute>
                </ProtectedRoute>
              }
            />

            <Route
              path="/partners"
              element={
                <ProtectedRoute>
                  <RoleBasedRoute requiredRole={ROLES.SUPER_ADMIN}>
                    <Layout>
                      <PartnersPage />
                    </Layout>
                  </RoleBasedRoute>
                </ProtectedRoute>
              }
            />

            <Route
              path="/trust-security"
              element={
                <ProtectedRoute>
                  <RoleBasedRoute requiredRole={ROLES.ADMIN}>
                    <Layout>
                      <TrustSecurityPage />
                    </Layout>
                  </RoleBasedRoute>
                </ProtectedRoute>
              }
            />

            <Route
              path="/audit-logs"
              element={
                <ProtectedRoute>
                  <RoleBasedRoute requiredRole={ROLES.ADMIN}>
                    <Layout>
                      <AuditLogsPage />
                    </Layout>
                  </RoleBasedRoute>
                </ProtectedRoute>
              }
            />

            <Route
              path="/gtm-analytics"
              element={
                <ProtectedRoute>
                  <RoleBasedRoute requiredRole={ROLES.SUPER_ADMIN}>
                    <Layout>
                      <GTMAnalyticsPage />
                    </Layout>
                  </RoleBasedRoute>
                </ProtectedRoute>
              }
            />

            {/* 404 - Not Found */}
            <Route path="*" element={<div>Page not found</div>} />
          </Routes>
        </Router>
      </NotificationProvider>
    </Provider>
  );
}

export default App;
