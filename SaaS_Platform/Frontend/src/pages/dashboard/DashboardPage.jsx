import "../common/styles.css";
import "./DashboardPage.css";
import { useCallback, useEffect, useState } from "react";
import {
  useAuth,
  useOrganization,
  useSubscription,
  useAppDispatch,
} from "../../store/hooks";
import { setOrganization } from "../../store/organizationSlice";
import { setSubscription } from "../../store/subscriptionSlice";
import Card, { CardBody, CardHeader } from "../../components/common/Card";
import * as organizationService from "../../services/api/organizationService";
import * as subscriptionService from "../../services/api/subscriptionService";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
  Legend,
} from "recharts";

export const DashboardPage = () => {
  const auth = useAuth();
  const organization = useOrganization();
  const subscription = useSubscription();
  const dispatch = useAppDispatch();
  const [loadError, setLoadError] = useState("");

  const loadDashboardData = useCallback(async () => {
    try {
      setLoadError("");
      const orgData = await organizationService.getCurrentUserOrganization();
      const subData = await subscriptionService.getCurrentSubscription();

      dispatch(setOrganization(orgData));
      dispatch(setSubscription(subData));
    } catch (error) {
      console.error("Error loading dashboard data:", error);
      const message =
        error.response?.data?.message ||
        error.message ||
        "Failed to load dashboard data.";
      setLoadError(message);
    }
  }, [dispatch]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  if (organization.loading) {
    return <LoadingSpinner />;
  }

  const usageSeries = [
    { day: "Mon", activeUsers: 12, apiCalls: 220 },
    { day: "Tue", activeUsers: 18, apiCalls: 310 },
    { day: "Wed", activeUsers: 15, apiCalls: 280 },
    { day: "Thu", activeUsers: 22, apiCalls: 390 },
    { day: "Fri", activeUsers: 20, apiCalls: 360 },
    { day: "Sat", activeUsers: 10, apiCalls: 150 },
    { day: "Sun", activeUsers: 8, apiCalls: 120 },
  ];

  const adoptionSeries = [
    { feature: "Onboarding", count: 14 },
    { feature: "Referrals", count: 9 },
    { feature: "Partners", count: 6 },
    { feature: "Audit Logs", count: 11 },
  ];

  return (
    <div className="dashboard-container">
      <h1>Dashboard</h1>

      {loadError && (
        <Card>
          <CardHeader>Data Loading Error</CardHeader>
          <CardBody>
            <p className="text-muted">{loadError}</p>
            <p className="text-muted">
              If you just updated the backend, log out and log in again.
            </p>
          </CardBody>
        </Card>
      )}

      <div className="dashboard-grid">
        <Card>
          <CardHeader>Welcome!</CardHeader>
          <CardBody>
            <p>
              Welcome back, {auth.user?.firstName} {auth.user?.lastName}
            </p>
            <p className="text-muted">Email: {auth.user?.email}</p>
            <p className="text-muted">Role: {auth.user?.role}</p>
          </CardBody>
        </Card>

        {organization.organization && (
          <Card>
            <CardHeader>Organization</CardHeader>
            <CardBody>
              <p>
                <strong>Name:</strong> {organization.organization.name || "N/A"}
              </p>
              <p>
                <strong>Country:</strong>{" "}
                {organization.organization.country || "N/A"}
              </p>
              <p className="text-muted">
                Created:{" "}
                {new Date(
                  organization.organization.createdAt,
                ).toLocaleDateString()}
              </p>
            </CardBody>
          </Card>
        )}

        {subscription.subscription && (
          <Card>
            <CardHeader>Subscription</CardHeader>
            <CardBody>
              <p>
                <strong>Plan:</strong> {subscription.subscription.plan}
              </p>
              <p>
                <strong>Status:</strong> {subscription.subscription.status}
              </p>
              {subscription.subscription.renewalDate && (
                <p className="text-muted">
                  Renewal Date:{" "}
                  {new Date(
                    subscription.subscription.renewalDate,
                  ).toLocaleDateString()}
                </p>
              )}
            </CardBody>
          </Card>
        )}

        <Card>
          <CardHeader>Weekly Usage (Sample)</CardHeader>
          <CardBody>
            <p className="text-muted">
              This is placeholder data so charts render.
            </p>
            <div style={{ width: "100%", height: 220 }}>
              <ResponsiveContainer>
                <LineChart data={usageSeries}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="activeUsers"
                    name="Active Users"
                    stroke="#667eea"
                    strokeWidth={2}
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="apiCalls"
                    name="API Calls"
                    stroke="#764ba2"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardBody>
        </Card>

        <LineChart data={usageSeries}>
  {/* Add a subtle glow filter if you want to be extra, but colors alone work great */}
  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.1)" />
  <XAxis dataKey="day" axisLine={false} tickLine={false} />
  <YAxis axisLine={false} tickLine={false} />
  <Tooltip 
    contentStyle={{ backgroundColor: '#1a1c2c', border: '1px solid #4fd1c5', borderRadius: '8px' }}
    itemStyle={{ color: '#fff' }}
  />
  <Legend />
  <Line
    type="monotone"
    dataKey="activeUsers"
    name="Active Users"
    stroke="#4fd1c5" 
    strokeWidth={3}
    dot={{ r: 4, fill: '#4fd1c5' }}
    activeDot={{ r: 8 }}
  />
  <Line
    type="monotone"
    dataKey="apiCalls"
    name="API Calls"
    stroke="#9f7aea"
    strokeWidth={3}
    dot={false}
  />
</LineChart>

        <Card>
          <CardHeader>Feature Adoption (Sample)</CardHeader>
          <CardBody>
            <p className="text-muted">Counts are placeholders.</p>
            <div style={{ width: "100%", height: 220 }}>
              <ResponsiveContainer>
                <BarChart data={adoptionSeries}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="feature" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="count" name="Usage" fill="#667eea" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
};

export default DashboardPage;
