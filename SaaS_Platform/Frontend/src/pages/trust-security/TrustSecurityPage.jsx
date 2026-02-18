import "../common/styles.css";
import { useEffect, useState } from "react";
import { useAuth } from "../../store/hooks";
import * as trustService from "../../services/api/trustService";
import * as auditLogService from "../../services/api/auditLogService";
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
  PieChart,
  Pie,
  Cell,
} from "recharts";

export const TrustSecurityPage = () => {
  const auth = useAuth();
  const organizationId = auth.user?.organizationId;
  const [logs, setLogs] = useState([]);
  const [securityStatus, setSecurityStatus] = useState(null);
  const [caseStudies, setCaseStudies] = useState([]);
  const [socialProofs, setSocialProofs] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    loadData();
  }, [organizationId]);

  const loadData = async () => {
    if (!organizationId) return;
    
    setLoading(true);
    setLoadError("");
    try {
      // Fetch audit logs and stats
      const logsResponse = await auditLogService.getAuditLogs(
        organizationId,
        0,
        15
      );
      const statsResponse = await auditLogService.getAuditLogStats(
        organizationId
      );

      // Fetch case studies and social proof
      const casesResponse = await trustService.getAllCaseStudies({
        isPublic: true,
      });
      const proofsResponse = await trustService.getAllSocialProofs();

      // Handle different response structures
      const logsData = logsResponse.logs || logsResponse.data || logsResponse;
      const statsData = statsResponse.stats || statsResponse;
      const casesData = casesResponse.caseStudies || casesResponse.data || casesResponse;
      const proofsData = proofsResponse.socialProofs || proofsResponse.data || proofsResponse;

      setLogs(Array.isArray(logsData) ? logsData : []);
      setStats(statsData);
      setCaseStudies(Array.isArray(casesData) ? casesData : []);
      setSocialProofs(Array.isArray(proofsData) ? proofsData : []);

      // Build security status from available data
      setSecurityStatus({
        totalLogs: statsData?.totalLogs || 0,
        logsLast24Hours: statsData?.logsLast24Hours || 0,
        caseStudies: (Array.isArray(casesData) ? casesData : []).length,
        socialProofRegions: (Array.isArray(proofsData) ? proofsData : []).length,
      });
    } catch (error) {
      console.error("Error loading trust data:", error);
      setLoadError(
        error.response?.data?.message ||
          error.message ||
          "Failed to load trust & security data"
      );
      // Set default security status even on error
      setSecurityStatus({
        totalLogs: 0,
        logsLast24Hours: 0,
        caseStudies: 0,
        socialProofRegions: 0,
      });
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
    log.action || "UNKNOWN",
    log.userId ? log.userId.substring(0, 8) : "System",
    new Date(log.createdAt || log.timestamp).toLocaleDateString(),
    log.ipAddress || "-",
  ]);

  // Process action counts from logs
  const actionCounts = logs.reduce((acc, log) => {
    const key = String(log.action || "UNKNOWN");
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});

  // Process logs by action from stats if available
  const statsActionCounts = stats?.logsByAction
    ? stats.logsByAction.reduce((acc, item) => {
        acc[item.action] = item._count;
        return acc;
      }, {})
    : actionCounts;

  const securitySeries = Object.keys(statsActionCounts).length
    ? Object.entries(statsActionCounts)
        .map(([action, count]) => ({ action, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 8)
    : [
        { action: "LOGIN", count: 10 },
        { action: "LOGOUT", count: 6 },
        { action: "USER_CREATE", count: 3 },
        { action: "EMAIL_VERIFICATION", count: 2 },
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
          <CardHeader>Security & Trust Dashboard</CardHeader>
          <CardBody>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
              <div style={{ padding: '1rem', background: '#f8f9fa', borderRadius: '4px' }}>
                <p style={{ margin: '0.5rem 0', fontSize: '0.9rem', color: '#666' }}>Total Activity Logs</p>
                <p style={{ margin: '0.5rem 0', fontSize: '1.8rem', fontWeight: 'bold', color: '#667eea' }}>
                  {securityStatus.totalLogs || 0}
                </p>
              </div>
              <div style={{ padding: '1rem', background: '#f8f9fa', borderRadius: '4px' }}>
                <p style={{ margin: '0.5rem 0', fontSize: '0.9rem', color: '#666' }}>Last 24 Hours</p>
                <p style={{ margin: '0.5rem 0', fontSize: '1.8rem', fontWeight: 'bold', color: '#667eea' }}>
                  {securityStatus.logsLast24Hours || 0}
                </p>
              </div>
              <div style={{ padding: '1rem', background: '#f8f9fa', borderRadius: '4px' }}>
                <p style={{ margin: '0.5rem 0', fontSize: '0.9rem', color: '#666' }}>Case Studies</p>
                <p style={{ margin: '0.5rem 0', fontSize: '1.8rem', fontWeight: 'bold', color: '#667eea' }}>
                  {securityStatus.caseStudies || 0}
                </p>
              </div>
              <div style={{ padding: '1rem', background: '#f8f9fa', borderRadius: '4px' }}>
                <p style={{ margin: '0.5rem 0', fontSize: '0.9rem', color: '#666' }}>Regional Coverage</p>
                <p style={{ margin: '0.5rem 0', fontSize: '1.8rem', fontWeight: 'bold', color: '#667eea' }}>
                  {securityStatus.socialProofRegions || 0}
                </p>
              </div>
            </div>
          </CardBody>
        </Card>
      )}

      <Card>
        <CardHeader>Activity Patterns</CardHeader>
        <CardBody>
          <div style={{ width: "100%", height: 300 }}>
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
        <CardHeader>Recent Activity Logs ({logs.length})</CardHeader>
        <CardBody>
          {logs.length > 0 ? (
            <Table
              headers={["Action", "User", "Timestamp", "IP Address"]}
              rows={tableRows}
            />
          ) : (
            <p className="text-muted">No activity logs found</p>
          )}
        </CardBody>
      </Card>

      {caseStudies.length > 0 && (
        <Card>
          <CardHeader>Client Success Stories ({caseStudies.length})</CardHeader>
          <CardBody>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1.5rem' }}>
              {caseStudies.slice(0, 4).map((study) => (
                <div key={study.id} style={{
                  border: '1px solid #e0e0e0',
                  borderRadius: '8px',
                  padding: '1rem',
                  background: 'white',
                }}>
                  <h4 style={{ margin: '0 0 0.5rem 0', color: '#667eea' }}>
                    {study.organizationName}
                  </h4>
                  <p style={{ margin: '0.25rem 0', fontSize: '0.85rem', color: '#999' }}>
                    {study.industry?.name.replace(/_/g, ' ')} • {study.country}
                  </p>
                  <p style={{ margin: '0.5rem 0', fontSize: '0.9rem', color: '#555', lineHeight: '1.4' }}>
                    {study.problemStatement}
                  </p>
                  {study.isFeatured && (
                    <span style={{
                      display: 'inline-block',
                      background: '#667eea',
                      color: 'white',
                      padding: '0.3rem 0.8rem',
                      borderRadius: '12px',
                      fontSize: '0.75rem',
                      fontWeight: 'bold',
                      marginTop: '0.5rem'
                    }}>
                      Featured
                    </span>
                  )}
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      )}

      {socialProofs.length > 0 && (
        <Card>
          <CardHeader>Global Trust Metrics ({socialProofs.length} Regions)</CardHeader>
          <CardBody>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
              {socialProofs.map((proof) => (
                <div key={proof.country} style={{
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  color: 'white',
                  padding: '1.5rem',
                  borderRadius: '8px',
                  textAlign: 'center',
                }}>
                  <h4 style={{ margin: '0 0 1rem 0' }}>{proof.country}</h4>
                  <div>
                    <p style={{ margin: '0.5rem 0', fontSize: '1.3rem', fontWeight: 'bold' }}>
                      {(proof.totalClientsCount || proof.totalClients || 0).toLocaleString()}
                    </p>
                    <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.85rem', opacity: 0.9 }}>Active Clients</p>
                  </div>
                  <div style={{ borderTop: '1px solid rgba(255,255,255,0.3)', marginTop: '0.75rem', paddingTop: '0.75rem' }}>
                    <p style={{ margin: '0.5rem 0', fontSize: '0.85rem', opacity: 0.9 }}>
                      {proof.averageSatisfaction || proof.avgSatisfaction}% Satisfaction
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      )}
    </div>
  );
};

export default TrustSecurityPage;
