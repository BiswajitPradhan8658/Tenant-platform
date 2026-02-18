import "../common/styles.css";
import { useCallback, useEffect, useState, useContext } from "react";
import { useReferrals, useAppDispatch } from "../../store/hooks";
import { setReferrals, setStatistics } from "../../store/referralsSlice";
import * as referralService from "../../services/api/referralService";
import Button from "../../components/common/Button";
import Card, { CardBody, CardHeader } from "../../components/common/Card";
import Modal from "../../components/common/Modal";
import FormInput from "../../components/common/FormInput";
import Table from "../../components/common/Table";
import NotificationContext from "../../contexts/NotificationContext";

export const ReferralsPage = () => {
  const referrals = useReferrals();
  const dispatch = useAppDispatch();
  const notificationContext = useContext(NotificationContext);
  const [showCodeModal, setShowCodeModal] = useState(false);
  const [generatedCode, setGeneratedCode] = useState("");

  const loadReferralData = useCallback(async () => {
    try {
      const myRefs = await referralService.getMyReferrals();
      const stats = await referralService.getReferralStatistics();
      dispatch(setReferrals(myRefs.referrals || myRefs.data || []));
      dispatch(setStatistics(stats.stats || stats));
    } catch (error) {
      console.error("Error loading referrals:", error);
    }
  }, [dispatch]);

  useEffect(() => {
    loadReferralData();
  }, [loadReferralData]);

  const handleGenerateCode = async () => {
    try {
      const result = await referralService.generateReferralCode();
      const code =
        result.referralCode ||
        result.code ||
        result.data?.referralCode ||
        result.data?.code ||
        "";
      setGeneratedCode(code);
      if (notificationContext) {
        notificationContext.addNotification(
          "Referral code generated successfully",
          "success",
        );
      }
    } catch (error) {
      if (notificationContext) {
        notificationContext.addNotification(
          "Failed to generate referral code",
          "error",
        );
      }
    }
  };

  const stats = referrals.statistics;
  const totalReferrals = stats?.referralsMade?.total ?? 0;
  const completedReferrals = stats?.referralsMade?.completed ?? 0;
  const pendingReferrals = stats?.referralsMade?.pending ?? 0;
  const failedReferrals = stats?.referralsMade?.failed ?? 0;

  const referralRows = (referrals.referrals || []).map((r) => [
    r.referralCode || "-",
    r.referredOrganization?.name || "-",
    r.rewardStatus || "PENDING",
    r.createdAt ? new Date(r.createdAt).toLocaleDateString() : "-",
  ]);

  return (
    <div>
      <h1>Referral Program</h1>

      <Card>
        <CardHeader>Your Statistics</CardHeader>
        <CardBody>
          {referrals.statistics && (
            <div className="stats-grid">
              <div className="stat-item">
                <h3>{totalReferrals}</h3>
                <p>Total Referrals</p>
              </div>
              <div className="stat-item">
                <h3>{completedReferrals}</h3>
                <p>Completed</p>
              </div>
              <div className="stat-item">
                <h3>{pendingReferrals}</h3>
                <p>Pending</p>
              </div>
            </div>
          )}
          <Button variant="primary" onClick={() => setShowCodeModal(true)}>
            Generate Referral Code
          </Button>
        </CardBody>
      </Card>

      <Card>
        <CardHeader>Your Referrals</CardHeader>
        <CardBody>
          <p className="text-muted">
            Referrals made: {referrals.referrals?.length || 0} (Failed:{" "}
            {failedReferrals})
          </p>
          <Table
            headers={["Code", "Referred Org", "Status", "Created"]}
            rows={referralRows}
          />
        </CardBody>
      </Card>

      <Modal
        isOpen={showCodeModal}
        onClose={() => setShowCodeModal(false)}
        title="Generate Referral Code"
        footer={
          <Button variant="secondary" onClick={() => setShowCodeModal(false)}>
            Close
          </Button>
        }
      >
        {generatedCode ? (
          <div>
            <p>Your referral code:</p>
            <FormInput value={generatedCode} disabled />
            <p className="text-muted">
              Share this code with others to earn rewards
            </p>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <Button
                variant="secondary"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(generatedCode);
                    notificationContext?.addNotification?.(
                      "Referral code copied",
                      "success",
                    );
                  } catch {
                    notificationContext?.addNotification?.(
                      "Failed to copy referral code",
                      "error",
                    );
                  }
                }}
              >
                Copy Code
              </Button>
              <Button
                variant="primary"
                onClick={async () => {
                  setGeneratedCode("");
                  await handleGenerateCode();
                }}
              >
                Generate New Code
              </Button>
            </div>
          </div>
        ) : (
          <Button variant="primary" onClick={handleGenerateCode}>
            Generate Code
          </Button>
        )}
      </Modal>
    </div>
  );
};

export default ReferralsPage;
