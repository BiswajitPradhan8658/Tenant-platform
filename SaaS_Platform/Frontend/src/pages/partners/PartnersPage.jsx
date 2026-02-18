import "../common/styles.css";
import { useCallback, useEffect, useState, useContext } from "react";
import { usePartners, useAppDispatch } from "../../store/hooks";
import { setPartners } from "../../store/partnersSlice";
import * as partnerService from "../../services/api/partnerService";
import Button from "../../components/common/Button";
import Card, { CardBody, CardHeader } from "../../components/common/Card";
import Table from "../../components/common/Table";
import Modal from "../../components/common/Modal";
import FormInput from "../../components/common/FormInput";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import NotificationContext from "../../contexts/NotificationContext";

export const PartnersPage = () => {
  const partners = usePartners();
  const dispatch = useAppDispatch();
  const notificationContext = useContext(NotificationContext);
  const addNotification = notificationContext?.addNotification;
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    commissionRate: "",
  });

  const loadPartners = useCallback(async () => {
    setLoading(true);
    try {
      const result = await partnerService.getAllPartners();
      dispatch(setPartners(result.data || []));
    } catch (error) {
      console.error("Error loading partners:", error);
      const message =
        error.response?.status === 403
          ? "You need SUPER_ADMIN access to view partners"
          : error.response?.data?.message || "Failed to load partners";
      addNotification?.(message, "error");
    } finally {
      setLoading(false);
    }
  }, [dispatch, addNotification]);

  useEffect(() => {
    loadPartners();
  }, [loadPartners]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await partnerService.registerPartner(
        formData.name,
        formData.email,
        parseFloat(formData.commissionRate),
      );
      setFormData({
        name: "",
        email: "",
        commissionRate: "",
      });
      setShowModal(false);
      loadPartners();
      addNotification?.("Partner registered successfully", "success");
    } catch (error) {
      console.error("Error registering partner:", error);
      addNotification?.(
        error.response?.data?.message || "Failed to register partner",
        "error",
      );
    }
  };

  const tableRows = (partners.partners || []).map((partner) => [
    partner.name,
    partner.email,
    partner.commissionRate + "%",
  ]);

  return (
    <div>
      <h1>Partner Management</h1>

      {loading && <LoadingSpinner />}

      <Card>
        <CardHeader>Partners</CardHeader>
        <CardBody>
          <Button variant="primary" onClick={() => setShowModal(true)}>
            Register Partner
          </Button>
          <Table
            headers={["Name", "Email", "Commission Rate"]}
            rows={tableRows}
          />
        </CardBody>
      </Card>

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Register Partner"
        footer={
          <>
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleSubmit}>
              Register
            </Button>
          </>
        }
      >
        <FormInput
          label="Partner Name"
          name="name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
        />
        <FormInput
          label="Email"
          name="email"
          type="email"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
        />
        <FormInput
          label="Commission Rate (%)"
          name="commissionRate"
          type="number"
          value={formData.commissionRate}
          onChange={(e) =>
            setFormData({ ...formData, commissionRate: e.target.value })
          }
        />
      </Modal>
    </div>
  );
};

export default PartnersPage;
