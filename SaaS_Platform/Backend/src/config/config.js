/**
 * Centralized configuration file
 * All environment variables and configuration should be accessed through this module
 * to avoid direct process.env usage throughout the codebase
 */

require("dotenv").config();

const config = {
  // Server
  port: process.env.PORT || 3000,
  nodeEnv: process.env.NODE_ENV || "development",

  // Database
  databaseUrl: process.env.DATABASE_URL,

  // JWT Configuration
  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: "1h",
  },

  // Refresh Token Configuration
  refreshToken: {
    secret: process.env.REFRESH_TOKEN_SECRET,
    expiresIn: "7d",
  },

  // Payments (Razorpay)
  razorpay: {
    keyId: process.env.RAZORPAY_KEY_ID,
    keySecret: process.env.RAZORPAY_KEY_SECRET,
    currency: process.env.RAZORPAY_CURRENCY || "INR",
  },

  // Feature flags
  features: {
    auditLogging: true,
    emailVerification: false,
    featureFlags: true,
    referralTracking: true,
  },

  // Validation
  validateConfig: function () {
    const requiredVars = ["JWT_SECRET", "REFRESH_TOKEN_SECRET", "DATABASE_URL"];
    const missing = requiredVars.filter((varName) => !process.env[varName]);

    if (missing.length > 0) {
      throw new Error(
        `Missing required environment variables: ${missing.join(", ")}`,
      );
    }
  },
};

// Validate on module load
config.validateConfig();

module.exports = config;
