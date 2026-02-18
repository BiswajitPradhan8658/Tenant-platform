import "../common/styles.css";
import { useCallback, useEffect, useState } from "react";
import { useFeatureFlags, useAppDispatch } from "../../store/hooks";
import { setFlags } from "../../store/featureFlagsSlice";
import * as featureFlagService from "../../services/api/featureFlagService";
import Button from "../../components/common/Button";
import Card, { CardBody, CardHeader } from "../../components/common/Card";
import Table from "../../components/common/Table";
import LoadingSpinner from "../../components/common/LoadingSpinner";

export const FeatureFlagsPage = () => {
  const featureFlags = useFeatureFlags();
  const dispatch = useAppDispatch();
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");

  const loadFeatureFlags = useCallback(async () => {
    try {
      setLoading(true);
      setLoadError("");
      const flags = await featureFlagService.getAllFeatureFlags();
      dispatch(setFlags(flags || []));
    } catch (error) {
      console.error("Error loading feature flags:", error);
      setLoadError(
        error.response?.data?.message || "Failed to load feature flags",
      );
    } finally {
      setLoading(false);
    }
  }, [dispatch]);

  useEffect(() => {
    loadFeatureFlags();
  }, [loadFeatureFlags]);

  const handleToggle = async (flagName, currentState) => {
    try {
      if (currentState) {
        await featureFlagService.disableFeatureFlag(flagName);
      } else {
        await featureFlagService.enableFeatureFlag(flagName);
      }
      loadFeatureFlags();
    } catch (error) {
      console.error("Error toggling feature flag:", error);
    }
  };

  const tableRows = (featureFlags.flags || []).map((flag) => [
    flag.name,
    flag.enabled ? "Yes" : "No",
    flag.rolloutRegions?.join(", ") || "All",
    <Button
      key={flag.name}
      variant={flag.enabled ? "danger" : "success"}
      size="sm"
      onClick={() => handleToggle(flag.name, flag.enabled)}
    >
      {flag.enabled ? "Disable" : "Enable"}
    </Button>,
  ]);

  return (
    <div>
      <h1>Feature Flags</h1>

      {loading && <LoadingSpinner />}

      <Card>
        <CardHeader>
          Manage Flags ({(featureFlags.flags || []).length})
        </CardHeader>
        <CardBody>
          {loadError && <p className="text-muted">{loadError}</p>}
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <Button variant="secondary" onClick={loadFeatureFlags}>
              Refresh
            </Button>
          </div>
          <Table
            headers={["Flag Name", "Enabled", "Regions", "Actions"]}
            rows={tableRows}
          />
        </CardBody>
      </Card>
    </div>
  );
};

export default FeatureFlagsPage;
