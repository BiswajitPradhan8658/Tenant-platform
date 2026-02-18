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
    <div>
      <h1>Organization Settings</h1>

      {organization.organization && (
        <>
          <Card>
            <CardHeader>Organization Details</CardHeader>
            <CardBody>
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
              <Button variant="primary" onClick={handleUpdate}>
                Save Changes
              </Button>
            </CardBody>
          </Card>

          <Card>
            <CardHeader>Org Trend (Sample-Friendly)</CardHeader>
            <CardBody>
              <p className="text-muted">
                Placeholder data so charts render cleanly.
              </p>
              <div style={{ width: "100%", height: 260 }}>
                <ResponsiveContainer>
                  <AreaChart data={sampleSeries}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Legend />
                    <Area
                      type="monotone"
                      dataKey="seatsUsed"
                      name="Seats Used"
                      stroke="#667eea"
                      fill="#667eea"
                      fillOpacity={0.25}
                      strokeWidth={2}
                    />
                    <Area
                      type="monotone"
                      dataKey="invites"
                      name="Invites"
                      stroke="#764ba2"
                      fill="#764ba2"
                      fillOpacity={0.18}
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardBody>
          </Card>
        </>
      )}
    </div>
  );
};

export default OrganizationPage;
