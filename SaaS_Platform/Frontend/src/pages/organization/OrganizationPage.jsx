import "../common/styles.css";
import "./OrganizationPage.css";
import { useCallback, useEffect, useContext } from "react";
import { useOrganization, useAppDispatch } from "../../store/hooks";
import { setOrganization, setSettings } from "../../store/organizationSlice";
import * as organizationService from "../../services/api/organizationService";
import FormInput from "../../components/common/FormInput";
import Button from "../../components/common/Button";
import Card, { CardBody, CardHeader } from "../../components/common/Card";
import NotificationContext from "../../contexts/NotificationContext";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";

export const OrganizationPage = () => {
  const organization = useOrganization();
  const dispatch = useAppDispatch();
  const notificationContext = useContext(NotificationContext);

  const loadOrganizationData = useCallback(async () => {
    try {
      const data = await organizationService.getCurrentUserOrganization();
      const settings = await organizationService.getOrganizationSettings();
      dispatch(setOrganization(data));
      dispatch(setSettings(settings));
    } catch (error) {
      console.error("Error loading organization:", error);
    }
  }, [dispatch]);

  useEffect(() => {
    loadOrganizationData();
  }, [loadOrganizationData]);

  const handleUpdate = async () => {
    try {
      const updated = await organizationService.updateOrganization(
        organization.organization,
      );
      dispatch(setOrganization(updated));
      if (notificationContext) {
        notificationContext.addNotification(
          "Organization updated successfully",
          "success",
        );
      }
    } catch (error) {
      if (notificationContext) {
        notificationContext.addNotification(
          "Failed to update organization",
          "error",
        );
      }
    }
  };

  const sampleSeries = [
    { month: "Jan", seatsUsed: 3, invites: 1 },
    { month: "Feb", seatsUsed: 4, invites: 1 },
    { month: "Mar", seatsUsed: 6, invites: 2 },
    { month: "Apr", seatsUsed: 7, invites: 2 },
    { month: "May", seatsUsed: 8, invites: 1 },
    { month: "Jun", seatsUsed: 10, invites: 3 },
  ];

  return (
    <div className="organization-page-container">
      <header className="page-header">
        <h1>Organization Settings</h1>
        <p className="text-muted">Manage your workspace and track member growth.</p>
      </header>

      {organization.organization && (
        <div className="organization-content-grid">
          {/* Section: Organization Details */}
          <Card>
            <CardHeader>Organization Details</CardHeader>
            <CardBody>
              <div className="form-layout">
                <FormInput
                  label="Organization Name"
                  name="name"
                  value={organization.organization.name || ""}
                  disabled
                />
                <FormInput
                  label="Country"
                  name="country"
                  value={organization.organization.country || ""}
                  disabled
                />
                <FormInput
                  label="Created Date"
                  value={new Date(
                    organization.organization.createdAt,
                  ).toLocaleDateString()}
                  disabled
                />
                <div className="form-actions">
                  <Button variant="primary" onClick={handleUpdate}>
                    Save Changes
                  </Button>
                </div>
              </div>
            </CardBody>
          </Card>

          {/* Section: Growth Chart */}
          <Card>
            <CardHeader>Organization Growth Trend</CardHeader>
            <CardBody>
              <p className="text-muted mb-4">
                Real-time visualization of your seat usage and pending invites.
              </p>
              <div style={{ width: "100%", height: 300 }}>
                <ResponsiveContainer>
                  <AreaChart data={sampleSeries} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      {/* Gradient for Seats Used */}
                      <linearGradient id="colorSeats" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#667eea" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#667eea" stopOpacity={0} />
                      </linearGradient>
                      {/* Gradient for Invites */}
                      <linearGradient id="colorInvites" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#764ba2" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#764ba2" stopOpacity={0} />
                      </linearGradient>
                    </defs>

                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                    
                    <XAxis 
                      dataKey="month" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: '#718096', fontSize: 12 }}
                      dy={10}
                    />
                    
                    <YAxis 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: '#718096', fontSize: 12 }}
                      allowDecimals={false} 
                    />
                    
                    <Tooltip 
                      contentStyle={{ 
                        borderRadius: '12px', 
                        border: 'none', 
                        boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                        backgroundColor: '#fff' 
                      }} 
                    />
                    
                    <Legend 
                      verticalAlign="top" 
                      align="right" 
                      iconType="circle" 
                      wrapperStyle={{ paddingBottom: '20px' }} 
                    />

                    <Area
                      type="monotone"
                      dataKey="seatsUsed"
                      name="Seats Used"
                      stroke="#667eea"
                      strokeWidth={3}
                      fillOpacity={1}
                      fill="url(#colorSeats)"
                    />
                    
                    <Area
                      type="monotone"
                      dataKey="invites"
                      name="Invites"
                      stroke="#764ba2"
                      strokeWidth={3}
                      fillOpacity={1}
                      fill="url(#colorInvites)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardBody>
          </Card>
        </div>
      )}
    </div>
  );
};

export default OrganizationPage;