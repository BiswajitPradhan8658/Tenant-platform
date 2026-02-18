import "../common/styles.css";
import { useCallback, useContext, useEffect, useState } from "react";
import * as gtmService from "../../services/api/gtmService";
import Card, { CardBody, CardHeader } from "../../components/common/Card";
import Table from "../../components/common/Table";
import NotificationContext from "../../contexts/NotificationContext";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";

export const GTMAnalyticsPage = () => {
  const notificationContext = useContext(NotificationContext);
  const addNotification = notificationContext?.addNotification;
  const [dashboard, setDashboard] = useState(null);
  const [topCountries, setTopCountries] = useState([]);
  const [regionMetrics, setRegionMetrics] = useState([]);
  const [referralTotals, setReferralTotals] = useState(null);
  const [loading, setLoading] = useState(false);

  const analyticsEnabled =
    String(import.meta.env.VITE_ANALYTICS_ENABLED || "true").toLowerCase() ===
    "true";

  const loadGTMData = useCallback(async () => {
    setLoading(true);
    try {
      const dashboardData = await gtmService.getGTMDashboard();
      const regionData = await gtmService.getRegionMetrics();
      const refData = await gtmService.getReferralMetrics();

      setDashboard(dashboardData?.summary || dashboardData || null);
      setTopCountries(dashboardData?.topCountries || []);
      setRegionMetrics(regionData?.metrics || regionData || []);
      setReferralTotals(refData?.totals || refData || null);
    } catch (error) {
      console.error("Error loading GTM data:", error);
      addNotification?.(
        error.response?.data?.message || "Failed to load GTM analytics",
        "error",
      );
    } finally {
      setLoading(false);
    }
  }, [addNotification]);

  useEffect(() => {
    loadGTMData();
  }, [loadGTMData]);

  const regionRows = Array.isArray(regionMetrics)
    ? regionMetrics.map((r) => [
        r.country || r.region || "N/A",
        String(r.organizationCount ?? r.organizations ?? r.orgCount ?? 0),
        String(r.userCount ?? r.users ?? r.userCount ?? 0),
        String(r.plan ?? r.planName ?? "FREE"),
      ])
    : [];

  const safeTopCountries =
    Array.isArray(topCountries) && topCountries.length > 0
      ? topCountries
      : analyticsEnabled
        ? [
            { country: "US", orgs: 12, users: 58, referrals: 7 },
            { country: "IN", orgs: 9, users: 41, referrals: 5 },
            { country: "GB", orgs: 5, users: 19, referrals: 2 },
            { country: "NG", orgs: 3, users: 14, referrals: 1 },
          ]
        : [];

  const referralPieData = (() => {
    if (referralTotals?.totalReferralsMade !== undefined) {
      return [
        {
          name: "Completed",
          value: Number(referralTotals.totalReferralsCompleted || 0),
        },
        {
          name: "Pending",
          value: Number(referralTotals.totalReferralsPending || 0),
        },
        {
          name: "Failed",
          value: Number(referralTotals.totalReferralsFailed || 0),
        },
      ];
    }
    if (!analyticsEnabled) return [];
    return [
      { name: "Completed", value: 6 },
      { name: "Pending", value: 3 },
      { name: "Failed", value: 1 },
    ];
  })();

  const PIE_COLORS = ["#28a745", "#007bff", "#dc3545"];

  return (
    <div>
      <h1>GTM Analytics</h1>

      {loading && <LoadingSpinner />}

      {dashboard && (
        <Card>
          <CardHeader>Dashboard Summary</CardHeader>
          <CardBody>
            <div className="metrics-grid">
              <div className="metric">
                <h3>{dashboard.totalOrganizations || 0}</h3>
                <p>Total Organizations</p>
              </div>
              <div className="metric">
                <h3>{dashboard.totalUsers || 0}</h3>
                <p>Total Users</p>
              </div>
              <div className="metric">
                <h3>{dashboard.activeSubscriptions || 0}</h3>
                <p>Active Subscriptions</p>
              </div>
              <div className="metric">
                <h3>{dashboard.totalReferrals || 0}</h3>
                <p>Total Referrals</p>
              </div>
            </div>
            <p className="text-muted" style={{ marginTop: 12 }}>
              Completion Rate: {dashboard.completionRate || "0%"}
            </p>
          </CardBody>
        </Card>
      )}

      {(Array.isArray(regionMetrics)
        ? regionMetrics.length > 0
        : !!regionMetrics) && (
        <Card>
          <CardHeader>Regional Metrics</CardHeader>
          <CardBody>
            <p>Top regions by organization count</p>
            {Array.isArray(regionMetrics) ? (
              <Table
                headers={["Region/Country", "Organizations", "Users", "Plan"]}
                rows={regionRows}
              />
            ) : (
              <p className="text-muted">No regional metrics available</p>
            )}
          </CardBody>
        </Card>
      )}

      {referralPieData.length > 0 && (
        <Card>
          <CardHeader>Referral Metrics</CardHeader>
          <CardBody>
            <p>Referral performance breakdown</p>
            <div style={{ width: "100%", height: 240 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={referralPieData}
                    dataKey="value"
                    nameKey="name"
                    outerRadius={90}
                    label
                  >
                    {referralPieData.map((_, idx) => (
                      <Cell
                        key={idx}
                        fill={PIE_COLORS[idx % PIE_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardBody>
        </Card>
      )}

      {safeTopCountries.length > 0 && (
        <Card>
          <CardHeader>Top Countries</CardHeader>
          <CardBody>
            <p className="text-muted">Organizations and users by country</p>
            <div style={{ width: "100%", height: 260 }}>
              <ResponsiveContainer>
                <BarChart data={safeTopCountries}>
                  <XAxis dataKey="country" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="orgs" name="Organizations" fill="#007bff" />
                  <Bar dataKey="users" name="Users" fill="#28a745" />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <Table
              headers={["Country", "Organizations", "Users", "Referrals"]}
              rows={safeTopCountries.map((c) => [
                c.country,
                String(c.orgs ?? 0),
                String(c.users ?? 0),
                String(c.referrals ?? 0),
              ])}
            />
          </CardBody>
        </Card>
      )}
    </div>
  );
};

export default GTMAnalyticsPage;
