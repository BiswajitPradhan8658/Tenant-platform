// Constants for roles
export const ROLES = {
  SUPER_ADMIN: "SUPER_ADMIN",
  ADMIN: "ADMIN",
  STAFF: "STAFF",
  USER: "USER",
};

// Role hierarchy
export const ROLE_HIERARCHY = {
  SUPER_ADMIN: 4,
  ADMIN: 3,
  STAFF: 2,
  USER: 1,
};

// Subscription plans
export const SUBSCRIPTION_PLANS = {
  FREE: "FREE",
  PRO: "PRO",
  ENTERPRISE: "ENTERPRISE",
};

// Plan features
export const PLAN_FEATURES = {
  FREE: {
    name: "Free",
    price: 0,
    users: 5,
    features: ["Basic features", "Community support"],
  },
  PRO: {
    name: "Pro",
    price: 29,
    users: 50,
    features: ["All Free features", "Email support", "Advanced analytics"],
  },
  ENTERPRISE: {
    name: "Enterprise",
    price: "Custom",
    users: "Unlimited",
    features: ["All Pro features", "24/7 support", "Custom integrations"],
  },
};

// Onboarding steps
export const ONBOARDING_STEPS = [
  { step: 1, name: "Company Information" },
  { step: 2, name: "User Invitation" },
  { step: 3, name: "Integration Setup" },
];

// Referral statuses
export const REFERRAL_STATUS = {
  PENDING: "PENDING",
  COMPLETED: "COMPLETED",
  FAILED: "FAILED",
};
