import "../common/styles.css";
import "./SubscriptionPage.css";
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
      const message = error.response?.data?.message || "Failed to load subscription";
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
      const checkout = await subscriptionService.createCheckout(selectedPlan);
      if (!checkout?.success) throw new Error(checkout?.message || "Failed to create checkout");

      const ok = await loadScript("https://checkout.razorpay.com/v1/checkout.js");
      if (!ok || !window.Razorpay) throw new Error("Failed to load Razorpay Checkout");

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
            addNotification?.(err.response?.data?.message || "Payment verification failed", "error");
          }
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (error) {
      addNotification?.(error.response?.data?.message || "Failed to upgrade subscription", "error");
    }
  };

  const currentPlanName = subscription.subscription?.plan;
  const paidPlanButtons = useMemo(
    () => availablePlans.length > 0
        ? availablePlans.filter((p) => p.name !== "FREE")
        : Object.keys(PLAN_FEATURES).filter((key) => key !== "FREE"),
    [availablePlans]
  );

  const plansToDisplay = availablePlans.length > 0
      ? availablePlans.map((p) => ({
          key: p.name,
          name: p.name,
          price: p.priceMonthly === 0 ? 0 : Number(p.priceMonthly ?? 0).toFixed(0),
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
    <div className="subscription-page-container">
      <header className="page-header">
        <h1>Subscription Management</h1>
        <p className="text-muted">Scale your plan as your organization grows.</p>
      </header>

      {(loading || plansLoading) && <LoadingSpinner />}

      {!loading && !plansLoading && !subscription.subscription && (
        <Card>
          <CardBody className="error-state">
            <p className="text-muted">{loadError ? loadError : "No subscription data loaded."}</p>
            <div className="button-group">
              <Button variant="primary" onClick={loadSubscriptionData}>Retry</Button>
              <Button variant="secondary" onClick={() => navigate("/organization")}>Go to Organization</Button>
            </div>
          </CardBody>
        </Card>
      )}

      {subscription.subscription && (
        <div className="subscription-content">
          {/* Section 1: Hero Current Plan Card */}
          <div className="current-plan-hero">
            <Card>
              <CardHeader>Current Subscription Status</CardHeader>
              <CardBody>
                <div className="hero-grid">
                  <div className="hero-text">
                    <h2 className="gradient-text">{subscription.subscription.plan}</h2>
                    <p className="status-badge">{subscription.subscription.status}</p>
                  </div>
                  <div className="hero-details">
                    {subscription.subscription.startDate && (
                      <p className="text-muted">Started: {new Date(subscription.subscription.startDate).toLocaleDateString()}</p>
                    )}
                    {subscription.subscription.daysRemaining !== undefined && (
                      <p className="days-left"><strong>{subscription.subscription.daysRemaining}</strong> days remaining</p>
                    )}
                  </div>
                  <Button variant="primary" onClick={() => { setSelectedPlan(null); setShowUpgradeModal(true); }}>
                    Upgrade Now
                  </Button>
                </div>
              </CardBody>
            </Card>
          </div>

          {/* Section 2: Comparison Chart */}
          <Card>
            <CardHeader>Plan Comparison</CardHeader>
            <CardBody>
              <div style={{ width: "100%", height: 300 }}>
                <ResponsiveContainer>
                  <BarChart data={planChartData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#718096'}} />
                    <YAxis axisLine={false} tickLine={false} tick={{fill: '#718096'}} />
                    <Tooltip 
                      cursor={{fill: 'rgba(102, 126, 234, 0.05)'}}
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px rgba(0,0,0,0.1)' }}
                    />
                    <Legend iconType="circle" />
                    <Bar dataKey="monthlyPrice" name="Monthly Price ($)" fill="#667eea" radius={[6, 6, 0, 0]} barSize={40} />
                    <Bar dataKey="maxUsers" name="Max Users" fill="#764ba2" radius={[6, 6, 0, 0]} barSize={40} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardBody>
          </Card>

          {/* Section 3: Detailed Plans Grid */}
          <h2 className="section-title">Available Plans</h2>
          <div className="plans-grid">
            {plansToDisplay.map((plan) => (
              <Card key={plan.key} className={currentPlanName === plan.key ? "active-plan-card" : ""}>
                {currentPlanName === plan.key && <div className="current-badge">Active</div>}
                <CardHeader><span style={{ fontWeight: 700 }}>{plan.name}</span></CardHeader>
                <CardBody>
                  <div className="plan-price">
                    {typeof plan.price === "number" || /^\d+$/.test(String(plan.price)) ? `$${plan.price}` : plan.price}
                    <span className="price-period">/mo</span>
                  </div>
                  <p className="user-limit">Up to {plan.users} Users</p>
                  <ul className="plan-features">
                    {plan.features.map((feature, idx) => <li key={idx}>{feature}</li>)}
                  </ul>
                </CardBody>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Upgrade Modal */}
      <Modal
        isOpen={showUpgradeModal}
        onClose={() => setShowUpgradeModal(false)}
        title="Choose Your New Plan"
        footer={
          <div className="modal-footer-btns">
            <Button variant="secondary" onClick={() => setShowUpgradeModal(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleUpgrade} disabled={!selectedPlan}>Proceed to Payment</Button>
          </div>
        }
      >
        <div className="upgrade-selection-grid">
          {paidPlanButtons.map((planKeyOrObj) => {
            const key = typeof planKeyOrObj === "string" ? planKeyOrObj : planKeyOrObj.name;
            const label = typeof planKeyOrObj === "string" ? (PLAN_FEATURES[planKeyOrObj]?.name || planKeyOrObj) : planKeyOrObj.name;
            return (
              <Button
                key={key}
                variant={selectedPlan === key ? "primary" : "secondary"}
                onClick={() => setSelectedPlan(key)}
                className={selectedPlan === key ? "selected-btn" : ""}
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