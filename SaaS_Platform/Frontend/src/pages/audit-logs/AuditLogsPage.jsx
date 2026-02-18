import "../common/styles.css";
import { useCallback, useEffect, useState } from "react";
import * as auditLogService from "../../services/api/auditLogService";
import { useAuth } from "../../store/hooks";
import Card, { CardBody, CardHeader } from "../../components/common/Card";
import Table from "../../components/common/Table";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import Button from "../../components/common/Button";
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

export const AuditLogsPage = () => {
  const auth = useAuth();
  const organizationId = auth.user?.organizationId;
  const [logs, setLogs] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");

  const loadAuditLogs = useCallback(async () => {
    if (!organizationId) return;

    setLoading(true);
    setLoadError("");
    try {
      const logsData = await auditLogService.getAuditLogs(
        organizationId,
        0,
        20,
      );
      const statsData = await auditLogService.getAuditLogStats(organizationId);
      setLogs(logsData.data || []);
      setStats(statsData);
    } catch (error) {
      console.error("Error loading audit logs:", error);
      setLoadError(
        error.response?.data?.message ||
          error.message ||
          "Failed to load audit logs",
      );
    } finally {
      setLoading(false);
    }
  }, [organizationId]);

  useEffect(() => {
    loadAuditLogs();
  }, [loadAuditLogs]);

  const tableRows = logs.map((log) => [
    log.action,
    log.userId,
    new Date(log.timestamp).toLocaleDateString(),
    log.ipAddress || "-",
  ]);

  const actionCounts = logs.reduce((acc, log) => {
    const action = String(log.action || "UNKNOWN");
    acc[action] = (acc[action] || 0) + 1;
    return acc;
  }, {});

  const actionSeries = Object.keys(actionCounts).length
    ? Object.entries(actionCounts)
        .map(([action, count]) => ({ action, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 8)
    : [
        { action: "LOGIN", count: 10 },
        { action: "LOGOUT", count: 6 },
        { action: "CREATE_USER", count: 3 },
        { action: "UPDATE_ORG", count: 2 },
      ];

  return (
    <div>
      <h1>Audit Logs</h1>

      {loading && <LoadingSpinner />}

      {loadError && !loading && (
        <Card>
          <CardHeader>Data Loading Error</CardHeader>
          <CardBody>
            <p className="text-muted">{loadError}</p>
            <Button variant="primary" onClick={loadAuditLogs} size="sm">
              Retry
            </Button>
          </CardBody>
        </Card>
      )}

      {stats && (
        <Card>
          <CardHeader>Statistics</CardHeader>
          <CardBody>
            <p>Total Logs: {stats.totalLogs || 0}</p>
            <p>Date Range: {stats.dateRange || "N/A"}</p>
          </CardBody>
        </Card>
      )}

      <Card>
        <CardHeader>Top Actions (Sample-Friendly)</CardHeader>
        <CardBody>
          <p className="text-muted">
            Uses current page logs when available; otherwise shows placeholders.
          </p>
          <div style={{ width: "100%", height: 260 }}>
            <ResponsiveContainer>
              <BarChart data={actionSeries}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="action" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Legend />
                <Bar dataKey="count" name="Occurrences" fill="#667eea" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader>Logs</CardHeader>
        <CardBody>
          <Table
            headers={["Action", "User", "Timestamp", "IP Address"]}
            rows={tableRows}
          />
        </CardBody>
      </Card>
    </div>
  );
};

export default AuditLogsPage;
