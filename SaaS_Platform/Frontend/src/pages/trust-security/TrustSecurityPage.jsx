import "../common/styles.css";
import { useEffect, useState } from "react";
import * as trustService from "../../services/api/trustService";
import Card, { CardBody, CardHeader } from "../../components/common/Card";
import Table from "../../components/common/Table";
import Button from "../../components/common/Button";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from "recharts";

export const TrustSecurityPage = () => {
  const [logs, setLogs] = useState([]);
  const [securityStatus, setSecurityStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    setLoadError("");
    try {
      const logsData = await trustService.getActivityLogs(0, 20);
      const statusData = await trustService.getSecurityStatus();
      setLogs(logsData.data || []);
      setSecurityStatus(statusData);
    } catch (error) {
      console.error("Error loading trust data:", error);
      setLoadError(
        error.response?.data?.message ||
          error.message ||
          "Failed to load trust & security data",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async (format) => {
    try {
      const data = await trustService.exportActivityLogs(format);
      // Handle download
      const element = document.createElement("a");
      const file = new Blob([JSON.stringify(data)], {
        type: "application/json",
      });
      element.href = URL.createObjectURL(file);
      element.download = `activity-logs.${format}`;
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
    } catch (error) {
      console.error("Error exporting logs:", error);
    }
  };

  const tableRows = logs.map((log) => [
    log.action,
    log.userId,
    new Date(log.createdAt).toLocaleDateString(),
    log.details || "-",
  ]);

  const actionCounts = logs.reduce((acc, log) => {
    const key = String(log.action || "UNKNOWN");
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});

  const securitySeries = Object.keys(actionCounts).length
    ? Object.entries(actionCounts).map(([action, count]) => ({
        action,
        count,
      }))
    : [
        { action: "LOGIN", count: 12 },
        { action: "PASSWORD_RESET", count: 3 },
        { action: "ROLE_CHANGE", count: 2 },
        { action: "EXPORT_LOGS", count: 4 },
      ];

  return (
    <div>
      <h1>Trust & Security</h1>

      {loading && <LoadingSpinner />}

      {loadError && !loading && (
        <Card>
          <CardHeader>Data Loading Error</CardHeader>
          <CardBody>
            <p className="text-muted">{loadError}</p>
            <Button variant="primary" onClick={loadData} size="sm">
              Retry
            </Button>
          </CardBody>
        </Card>
      )}

      {securityStatus && (
        <Card>
          <CardHeader>Security Status</CardHeader>
          <CardBody>
            <div className="security-stats">
              <div>
                <h3>Email Verification</h3>
                <p>
                  {securityStatus.emailVerifiedCount}/
                  {securityStatus.totalUsers} users verified
                </p>
              </div>
              <div>
                <h3>Active Subscriptions</h3>
                <p>{securityStatus.activeSubscriptions || 0}</p>
              </div>
            </div>
          </CardBody>
        </Card>
      )}

      <Card>
        <CardHeader>Security Events (Sample-Friendly)</CardHeader>
        <CardBody>
          <p className="text-muted">
            Uses recent logs when available; otherwise shows placeholder counts.
          </p>
          <div style={{ width: "100%", height: 260 }}>
            <ResponsiveContainer>
              <BarChart data={securitySeries}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="action" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Legend />
                <Bar dataKey="count" name="Events" fill="#667eea" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader>Activity Logs</CardHeader>
        <CardBody>
          <div className="mb-3">
            <Button
              variant="secondary"
              onClick={() => handleExport("json")}
              size="sm"
            >
              Export JSON
            </Button>
            <Button
              variant="secondary"
              onClick={() => handleExport("csv")}
              size="sm"
            >
              Export CSV
            </Button>
          </div>
          <Table
            headers={["Action", "User", "Date", "Details"]}
            rows={tableRows}
          />
        </CardBody>
      </Card>
    </div>
  );
};

export default TrustSecurityPage;
