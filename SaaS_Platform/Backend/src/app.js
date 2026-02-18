const express = require("express");
const cors = require("cors");
const authRoutes = require("./routes/authRoutes");
const organizationRoutes = require("./routes/organizationRoutes");
const protectedRoutes = require("./routes/protectedRoutes");
const userRoutes = require("./routes/userRoutes");
const subscriptionRoutes = require("./routes/subscriptionRoutes");
const partnerRoutes = require("./routes/partnerRoutes");
const onboardingRoutes = require("./routes/onboardingRoutes");
const auditLogRoutes = require("./routes/auditLogRoutes");
const trustRoutes = require("./routes/trustRoutes");
const featureFlagRoutes = require("./routes/featureFlagRoutes");
const referralRoutes = require("./routes/referralRoutes");
const gtmRoutes = require("./routes/gtmRoutes");
const industryRoutes = require("./routes/industryRoutes");
const leadRoutes = require("./routes/leadRoutes");
const demoRoutes = require("./routes/demoRoutes");
const pricingRoutes = require("./routes/pricingRoutes");
const errorHandler = require("./middlewares/errorHandler");
const {
  auditLoggingMiddleware,
} = require("./middlewares/auditLoggingMiddleware");

const app = express();

app.use(cors());
app.use(express.json());
app.use(auditLoggingMiddleware);

app.get("/", (req, res) => {
  res.send("SaaS Backend is Running");
});

// Authentication routes
app.use("/api/auth", authRoutes);

// Organization routes
app.use("/api/organizations", organizationRoutes);

// User management routes
app.use("/api/users", userRoutes);

// Subscription management routes
app.use("/api/subscription", subscriptionRoutes);

// Partner ecosystem routes
app.use("/api/partners", partnerRoutes);

// Onboarding management routes
app.use("/api/onboarding", onboardingRoutes);

// Audit log routes
app.use("/api", auditLogRoutes);

// Trust and security routes
app.use("/api/trust", trustRoutes);

// Feature flag routes
app.use("/api/features", featureFlagRoutes);

// Referral tracking routes
app.use("/api/referrals", referralRoutes);

// GTM analytics routes
app.use("/api/gtm", gtmRoutes);

// Industry modules routes
app.use("/api/industries", industryRoutes);

// Lead management routes
app.use("/api/leads", leadRoutes);

// Demo routes
app.use("/api/demos", demoRoutes);

// Pricing routes
app.use("/api/pricing", pricingRoutes);

// Protected test routes
app.use("/api/test", protectedRoutes);

// Centralized error handling middleware (must be last)
app.use(errorHandler);

module.exports = app;
