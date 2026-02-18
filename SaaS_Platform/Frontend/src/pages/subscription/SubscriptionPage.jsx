import "../common/styles.css";
import { useCallback, useEffect, useMemo, useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { useSubscription, useAppDispatch } from "../../store/hooks";
import { setSubscription } from "../../store/subscriptionSlice";
import * as subscriptionService from "../../services/api/subscriptionService";
import { PLAN_FEATURES } from "../../utils/constants";
import Button from "../../components/common/Button";
import Card, { CardBody, CardHeader } from "../../components/common/Card";
import Modal from "../../components/common/Modal";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import NotificationContext from "../../contexts/NotificationContext";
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

const loadScript = (src) =>
  new Promise((resolve) => {
    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing) return resolve(true);
    const script = document.createElement("script");
    script.src = src;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

export const SubscriptionPage = () => {
  const subscription = useSubscription();
  const dispatch = useAppDispatch();
  const notificationContext = useContext(NotificationContext);
  const addNotification = notificationContext?.addNotification;
  const navigate = useNavigate();
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [availablePlans, setAvailablePlans] = useState([]);
  const [loading, setLoading] = useState(false);
  const [plansLoading, setPlansLoading] = useState(false);
  const [loadError, setLoadError] = useState(null);

  const loadSubscriptionData = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await subscriptionService.getCurrentSubscription();
      dispatch(setSubscription(data));
    } catch (error) {
      console.error("Error loading subscription:", error);
      const message =
        error.response?.data?.message || "Failed to load subscription";
      setLoadError(message);
      addNotification?.(message, "error");
    } finally {
      setLoading(false);
    }
  }, [dispatch, addNotification]);

  const loadPlans = useCallback(async () => {
    setPlansLoading(true);
    try {
      const result = await subscriptionService.getAvailablePlans();
      const plans = result?.data || [];
      setAvailablePlans(plans);
    } catch (error) {
      console.error("Error loading plans:", error);
      // Fallback: keep showing PLAN_FEATURES
    } finally {
      setPlansLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSubscriptionData();
    loadPlans();
  }, [loadSubscriptionData, loadPlans]);

  const handleUpgrade = async () => {
    try {
      // Create a Razorpay order on backend
      const checkout = await subscriptionService.createCheckout(selectedPlan);

      if (!checkout?.success) {
        throw new Error(checkout?.message || "Failed to create checkout");
      }

      const ok = await loadScript(
        "https://checkout.razorpay.com/v1/checkout.js",
      );
      if (!ok || !window.Razorpay) {
        throw new Error("Failed to load Razorpay Checkout");
      }

      const options = {
        key: checkout.data.keyId,
        amount: checkout.data.amount,
        currency: checkout.data.currency,
        name: "SaaS Platform",
        description: `Upgrade to ${checkout.data.planName}`,
        order_id: checkout.data.orderId,
        handler: async (response) => {
          try {
            await subscriptionService.confirmCheckout(selectedPlan, response);
            await loadSubscriptionData();
            setShowUpgradeModal(false);
            addNotification?.("Subscription upgraded successfully", "success");
          } catch (err) {
            addNotification?.(
              err.response?.data?.message || "Payment verification failed",
              "error",
            );
          }
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (error) {
      addNotification?.(
        error.response?.data?.message || "Failed to upgrade subscription",
        "error",
      );
    }
  };

  const currentPlanName = subscription.subscription?.plan;
  const paidPlanButtons = useMemo(
    () =>
      availablePlans.length > 0
        ? availablePlans.filter((p) => p.name !== "FREE")
        : Object.keys(PLAN_FEATURES).filter((key) => key !== "FREE"),
    [availablePlans],
  );

  const plansToDisplay =
    availablePlans.length > 0
      ? availablePlans.map((p) => ({
          key: p.name,
          name: p.name,
          price:
            p.priceMonthly === 0 ? 0 : Number(p.priceMonthly ?? 0).toFixed(0),
          users: p.maxUsers,
          features: PLAN_FEATURES[p.name]?.features || [],
        }))
      : Object.entries(PLAN_FEATURES).map(([key, plan]) => ({
          key,
          name: key,
          price: plan.price,
          users: plan.users,
          features: plan.features,
        }));

  const planChartData = plansToDisplay
    .map((p) => ({
      name: String(p.name),
      monthlyPrice: Number(String(p.price).replace(/[^0-9.]/g, "")) || 0,
      maxUsers: Number(p.users) || 0,
    }))
    .slice(0, 6);

  return (
    <div>
      <h1>Subscription Management</h1>

      {(loading || plansLoading) && <LoadingSpinner />}

      {!loading && !plansLoading && !subscription.subscription && (
        <Card>
          <CardHeader>Subscription</CardHeader>
          <CardBody>
            <p className="text-muted">
              {loadError ? loadError : "No subscription data loaded yet."}
            </p>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <Button variant="primary" onClick={loadSubscriptionData}>
                Retry
              </Button>
              <Button
                variant="secondary"
                onClick={() => navigate("/organization")}
              >
                Go to Organization
              </Button>
              <Button
                variant="secondary"
                onClick={() => navigate("/onboarding")}
              >
                Go to Onboarding
              </Button>
            </div>
          </CardBody>
        </Card>
      )}

      {subscription.subscription && (
        <div>
          <Card>
            <CardHeader>Current Plan</CardHeader>
            <CardBody>
              <h3>{subscription.subscription.plan}</h3>
              <p>Status: {subscription.subscription.status}</p>
              {subscription.subscription.startDate && (
                <p className="text-muted">
                  Started:{" "}
                  {new Date(
                    subscription.subscription.startDate,
                  ).toLocaleDateString()}
                </p>
              )}
              {subscription.subscription.daysRemaining !== null &&
                subscription.subscription.daysRemaining !== undefined && (
                  <p className="text-muted">
                    Days remaining: {subscription.subscription.daysRemaining}
                  </p>
                )}
              <Button
                variant="primary"
                onClick={() => {
                  setSelectedPlan(null);
                  setShowUpgradeModal(true);
                }}
              >
                Upgrade Plan
              </Button>
            </CardBody>
          </Card>

          <Card>
            <CardHeader>Plan Comparison (Sample-Friendly)</CardHeader>
            <CardBody>
              <p className="text-muted">
                Uses real plan data when available; otherwise shows placeholders
                from defaults.
              </p>
              <div style={{ width: "100%", height: 260 }}>
                <ResponsiveContainer>
                  <BarChart data={planChartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar
                      dataKey="monthlyPrice"
                      name="Monthly Price"
                      fill="#667eea"
                    />
                    <Bar dataKey="maxUsers" name="Max Users" fill="#764ba2" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardBody>
          </Card>

          <h2>Available Plans</h2>
          <div className="plans-grid">
            {plansToDisplay.map((plan) => (
              <Card key={plan.key}>
                <CardHeader>
                  {plan.name}
                  {currentPlanName === plan.key ? " (Current)" : ""}
                </CardHeader>
                <CardBody>
                  <p className="plan-price">
                    {typeof plan.price === "number" ||
                    /^\d+$/.test(String(plan.price))
                      ? `$${plan.price}`
                      : plan.price}
                  </p>
                  <p>Max Users: {plan.users}</p>
                  <ul className="plan-features">
                    {plan.features.map((feature, idx) => (
                      <li key={idx}>{feature}</li>
                    ))}
                  </ul>
                </CardBody>
              </Card>
            ))}
          </div>
        </div>
      )}

      <Modal
        isOpen={showUpgradeModal}
        onClose={() => setShowUpgradeModal(false)}
        title="Upgrade Subscription"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setShowUpgradeModal(false)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleUpgrade}
              disabled={!selectedPlan}
            >
              Upgrade
            </Button>
          </>
        }
      >
        <p>Select a plan to upgrade to:</p>
        <div className="plans-grid">
          {paidPlanButtons.map((planKeyOrObj) => {
            const key =
              typeof planKeyOrObj === "string"
                ? planKeyOrObj
                : planKeyOrObj.name;
            const label =
              typeof planKeyOrObj === "string"
                ? PLAN_FEATURES[planKeyOrObj]?.name || planKeyOrObj
                : planKeyOrObj.name;

            return (
              <Button
                key={key}
                variant={selectedPlan === key ? "primary" : "secondary"}
                onClick={() => setSelectedPlan(key)}
              >
                {label}
              </Button>
            );
          })}
        </div>
      </Modal>
    </div>
  );
};

export default SubscriptionPage;
