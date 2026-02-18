import apiClient from "./apiClient";

// Get current subscription
export const getCurrentSubscription = async () => {
  const response = await apiClient.get("/subscription/current");
  return response.data;
};

// Upgrade subscription
export const upgradeSubscription = async (newPlan) => {
  const response = await apiClient.post("/subscription/upgrade", {
    planName: newPlan,
  });
  return response.data;
};

// List available plans
export const getAvailablePlans = async () => {
  const response = await apiClient.get("/subscription/plans");
  return response.data;
};

// Razorpay checkout
export const createCheckout = async (planName) => {
  const response = await apiClient.post("/subscription/checkout", { planName });
  return response.data;
};

// Razorpay confirm
export const confirmCheckout = async (planName, payment) => {
  const response = await apiClient.post("/subscription/confirm", {
    planName,
    ...payment,
  });
  return response.data;
};

// Get subscription history
export const getSubscriptionHistory = async () => {
  const response = await apiClient.get("/subscription/history");
  return response.data;
};

// Cancel subscription
export const cancelSubscription = async () => {
  const response = await apiClient.post("/subscription/cancel");
  return response.data;
};
