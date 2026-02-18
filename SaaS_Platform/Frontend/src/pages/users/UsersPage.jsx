import "../common/styles.css";
import "./UsersPage.css";
import { useCallback, useEffect, useState, useContext } from "react";
import { useUsers, useAppDispatch } from "../../store/hooks";
import { setUsers, updateUserRole } from "../../store/usersSlice";
import * as userService from "../../services/api/userService";
import Select from "../../components/common/Select";
import Button from "../../components/common/Button";
import Table from "../../components/common/Table";
import Modal from "../../components/common/Modal";
import Card, { CardBody, CardHeader } from "../../components/common/Card";
import NotificationContext from "../../contexts/NotificationContext";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from "recharts";

export const UsersPage = () => {
  const users = useUsers();
  const dispatch = useAppDispatch();
  const notificationContext = useContext(NotificationContext);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [newRole, setNewRole] = useState("");

  const loadUsers = useCallback(async () => {
    try {
      const data = await userService.getManagedUsers();
      dispatch(setUsers(data));
    } catch (error) {
      console.error("Error loading users:", error);
    }
  }, [dispatch]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleChangeRole = async () => {
    try {
      await userService.changeUserRole(selectedUser.id, newRole);
      dispatch(updateUserRole({ userId: selectedUser.id, newRole }));
      setShowRoleModal(false);
      if (notificationContext) {
        notificationContext.addNotification(
          "User role updated successfully",
          "success",
        );
      }
    } catch (error) {
      if (notificationContext) {
        notificationContext.addNotification(
          "Failed to update user role",
          "error",
        );
      }
    }
  };

  const tableRows = (users.users || []).map((user) => [
    user.email,
    user.firstName + " " + user.lastName,
    user.role,
    <Button
      key={user.id}
      variant="primary"
      size="sm"
      onClick={() => {
        setSelectedUser(user);
        setNewRole(user.role);
        setShowRoleModal(true);
      }}
    >
      Change Role
    </Button>,
  ]);

  const roleCounts = (users.users || []).reduce((acc, user) => {
    const role = String(user.role || "USER");
    acc[role] = (acc[role] || 0) + 1;
    return acc;
  }, /** @type {Record<string, number>} */ ({}));

  const rolePieData = Object.keys(roleCounts).length
    ? Object.entries(roleCounts).map(([name, value]) => ({
        name,
        value,
      }))
    : [
        { name: "ADMIN", value: 1 },
        { name: "STAFF", value: 2 },
        { name: "USER", value: 7 },
      ];

  const ROLE_COLORS = {
    ADMIN: "#667eea",
    STAFF: "#764ba2",
    USER: "#007bff",
  };

  return (
    <div>
      <h1>User Management</h1>

      <Card>
        <CardHeader>Role Distribution (Sample-Friendly)</CardHeader>
        <CardBody>
          <p className="text-muted">
            Uses real team members when loaded; otherwise shows placeholder
            breakdown.
          </p>
          <div style={{ width: "100%", height: 260 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={rolePieData}
                  dataKey="value"
                  nameKey="name"
                  outerRadius={90}
                  label
                >
                  {rolePieData.map((entry) => (
                    <Cell
                      key={entry.name}
                      fill={ROLE_COLORS[entry.name] || "#667eea"}
                    />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <p className="text-muted">
            Total users:{" "}
            {(users.users || []).length ||
              rolePieData.reduce((s, r) => s + r.value, 0)}
          </p>
        </CardBody>
      </Card>

      <Card>
        <CardHeader>Team Members</CardHeader>
        <CardBody>
          <Table
            headers={["Email", "Name", "Role", "Actions"]}
            rows={tableRows}
          />
        </CardBody>
      </Card>

      <Modal
        isOpen={showRoleModal}
        onClose={() => setShowRoleModal(false)}
        title="Change User Role"
        footer={
          <>
            <Button variant="secondary" onClick={() => setShowRoleModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleChangeRole}>
              Update Role
            </Button>
          </>
        }
      >
        {selectedUser && (
          <div>
            <p>Changing role for: {selectedUser.email}</p>
            <Select
              label="New Role"
              name="newRole"
              value={newRole}
              onChange={(e) => setNewRole(e.target.value)}
              options={[
                { value: "USER", label: "User" },
                { value: "STAFF", label: "Staff" },
                { value: "ADMIN", label: "Admin" },
              ]}
            />
          </div>
        )}
      </Modal>
    </div>
  );
};

export default UsersPage;
