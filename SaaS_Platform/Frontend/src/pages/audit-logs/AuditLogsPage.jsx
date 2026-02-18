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
  const [pagination, setPagination] = useState({ skip: 0, take: 20 });

  const loadAuditLogs = useCallback(async () => {
    if (!organizationId) return;

    setLoading(true);
    setLoadError("");
    try {
      const logsResponse = await auditLogService.getAuditLogs(
        organizationId,
        pagination.skip,
        pagination.take
      );
      
      const statsResponse = await auditLogService.getAuditLogStats(organizationId);
      
      // Handle different response structures
      const logsData = logsResponse.logs || logsResponse.data || logsResponse;
      const statsData = statsResponse.stats || statsResponse;
      
      setLogs(Array.isArray(logsData) ? logsData : []);
      setStats(statsData);
    } catch (error) {
      console.error("Error loading audit logs:", error);
      setLoadError(
        error.response?.data?.message ||
          error.message ||
          "Failed to load audit logs"
      );
    } finally {
      setLoading(false);
    }
  }, [organizationId, pagination]);

  useEffect(() => {
    loadAuditLogs();
  }, [loadAuditLogs]);

  const tableRows = logs.map((log) => [
    log.action || "UNKNOWN",
    log.userId ? log.userId.substring(0, 8) : "System",
    new Date(log.createdAt || log.timestamp).toLocaleDateString(),
    log.ipAddress || "-",
  ]);

  // Process action counts from logs
  const actionCounts = logs.reduce((acc, log) => {
    const action = String(log.action || "UNKNOWN");
    acc[action] = (acc[action] || 0) + 1;
    return acc;
  }, {});

  // Process logs by action from stats if available
  const statsActionCounts = stats?.logsByAction
    ? stats.logsByAction.reduce((acc, item) => {
        acc[item.action] = item._count;
        return acc;
      }, {})
    : actionCounts;

  const actionSeries = Object.keys(statsActionCounts).length
    ? Object.entries(statsActionCounts)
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
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
              <div>
                <p style={{ margin: '0.5rem 0', fontSize: '0.9rem', color: '#666' }}>Total Logs</p>
                <p style={{ margin: '0.5rem 0', fontSize: '1.5rem', fontWeight: 'bold', color: '#667eea' }}>
                  {stats.totalLogs || 0}
                </p>
              </div>
              <div>
                <p style={{ margin: '0.5rem 0', fontSize: '0.9rem', color: '#666' }}>Last 24 Hours</p>
                <p style={{ margin: '0.5rem 0', fontSize: '1.5rem', fontWeight: 'bold', color: '#667eea' }}>
                  {stats.logsLast24Hours || 0}
                </p>
              </div>
              <div>
                <p style={{ margin: '0.5rem 0', fontSize: '0.9rem', color: '#666' }}>Action Types</p>
                <p style={{ margin: '0.5rem 0', fontSize: '1.5rem', fontWeight: 'bold', color: '#667eea' }}>
                  {stats.logsByAction ? stats.logsByAction.length : 0}
                </p>
              </div>
              <div>
                <p style={{ margin: '0.5rem 0', fontSize: '0.9rem', color: '#666' }}>Top Active Users</p>
                <p style={{ margin: '0.5rem 0', fontSize: '1.5rem', fontWeight: 'bold', color: '#667eea' }}>
                  {stats.topActiveUsers || 0}
                </p>
              </div>
            </div>
          </CardBody>
        </Card>
      )}

      <Card>
        <CardHeader>Top Actions</CardHeader>
        <CardBody>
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
        <CardHeader>Recent Logs ({logs.length})</CardHeader>
        <CardBody>
          {logs.length > 0 ? (
            <Table
              headers={["Action", "User", "Timestamp", "IP Address"]}
              rows={tableRows}
            />
          ) : (
            <p className="text-muted">No audit logs found</p>
          )}
        </CardBody>
      </Card>
    </div>
  );
};

export default AuditLogsPage;
