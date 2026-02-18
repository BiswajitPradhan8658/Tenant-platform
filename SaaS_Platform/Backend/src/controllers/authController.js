const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const config = require("../config/config");
const prisma = require("../config/prismaClient");
const { initializeOnboarding } = require("../services/onboardingService");
const {
  createAuditLog,
  AuditLogActions,
} = require("../services/auditLogService");
const {
  validateReferralCode,
  createReferral,
} = require("../services/referralService");

const JWT_SECRET = config.jwt.secret;
const REFRESH_TOKEN_SECRET = config.refreshToken.secret;

// Generate Access Token (short-lived - 1 hour)
// Now includes activeOrganizationId for multi-org context
const generateAccessToken = (user, activeOrganizationId = null) => {
  // Use provided activeOrganizationId or fall back to user's primary organization
  const orgId = activeOrganizationId || user.organizationId;
  
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role,
      activeOrganizationId: orgId,  // Add active organization to token
      timestamp: Date.now(),
    },
    JWT_SECRET,
    { expiresIn: '1h' },
  );
};

// Generate Refresh Token (long-lived - 7 days)
const generateRefreshToken = (userId) => {
  return jwt.sign({ id: userId }, REFRESH_TOKEN_SECRET, { expiresIn: "7d" });
};

// Register controller
const register = async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      email,
      password,
      organizationName,
      role,
      referralCode,
      industryType,
      country,
    } = req.body;

    // Check if email already exists
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ message: "Email already exists" });
    }

    // Organization name must be unique (registration creates a new tenant org)
    // If the name already exists, return a clear error instead of a Prisma crash.
    const existingOrganization = await prisma.organization.findUnique({
      where: { name: organizationName },
      select: { id: true },
    });
    if (existingOrganization) {
      return res.status(400).json({
        message:
          "Organization name already exists. Registration creates a new organization; use a different organization name.",
      });
    }

    // Validate referral code if provided
    let referrerOrganizationId = null;
    if (referralCode) {
      const referralValidation = await validateReferralCode(referralCode);
      if (!referralValidation.valid) {
        return res.status(400).json({
          message: "Invalid referral code",
          details: referralValidation.message,
        });
      }
      referrerOrganizationId = referralValidation.referrerId;
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Get currency based on country
    const getCurrencyByCountry = (countryCode) => {
      const currencyMap = {
        IN: "INR",
        BD: "BDT",
        US: "USD",
        GB: "GBP",
        NG: "NGN",
        KE: "KES",
        ID: "IDR",
        PH: "PHP",
        VN: "VND",
        PK: "PKR",
      };
      return currencyMap[countryCode] || "USD";
    };

    // Use transaction for atomic registration, referral creation, and onboarding initialization
    const registrationResult = await prisma.$transaction(async (tx) => {
      // Create organization first (required because User.organizationId is NOT NULL)
      const organization = await tx.organization.create({
        data: {
          name: organizationName,
          ownerId: null,
          country: country || "US",
          currency: getCurrencyByCountry(country),
          industryType: industryType || "GENERIC",
        },
      });

      // Create user linked to organization
      const user = await tx.user.create({
        data: {
          firstName,
          lastName,
          email,
          password: hashedPassword,
          role: role || "ADMIN",
          emailVerified: true,
          verificationToken: null,
          verificationExpiresAt: null,
          organizationId: organization.id,
        },
      });

      // Mark user as organization owner
      await tx.organization.update({
        where: { id: organization.id },
        data: { ownerId: user.id },
      });

      // Initialize onboarding status for the organization
      const onboarding = await tx.onboardingStatus.create({
        data: {
          organizationId: organization.id,
          step: "SIGNUP",
          completed: false,
        },
      });

      // Ensure a default FREE subscription exists for the new organization
      const freePlan = await tx.plan.upsert({
        where: { name: "FREE" },
        update: {},
        create: {
          name: "FREE",
          priceMonthly: 0,
          priceYearly: 0,
          maxUsers: 5,
          isActive: true,
        },
      });

      await tx.subscription.create({
        data: {
          organizationId: organization.id,
          planId: freePlan.id,
          status: "ACTIVE",
        },
      });

      const accessToken = generateAccessToken(user);
      const refreshToken = generateRefreshToken(user.id);

      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 7);

      await tx.refreshToken.create({
        data: {
          token: refreshToken,
          userId: user.id,
          expiresAt,
        },
      });

      // Create referral record if referral code was provided
      let referral = null;
      if (referrerOrganizationId) {
        // Generate a new unique referral code for this referral relationship
        const crypto = require('crypto');
        let newReferralCode;
        let isUnique = false;
        
        // Generate unique referral code
        while (!isUnique) {
          const timestamp = Math.floor(Date.now() / 1000).toString(16);
          const randomPart = crypto.randomBytes(2).toString('hex').toUpperCase();
          const orgPart = organization.id.substring(0, 8).toUpperCase();
          newReferralCode = `REF-${orgPart}-${timestamp}-${randomPart}`;
          
          // Check if code already exists
          const existing = await tx.referral.findUnique({
            where: { referralCode: newReferralCode }
          });
          isUnique = !existing;
        }
        
        referral = await tx.referral.create({
          data: {
            referralCode: newReferralCode,
            referrerOrganizationId,
            referredOrganizationId: organization.id,
            rewardStatus: "PENDING",
          },
        });

        // Log referral usage in registration
        await tx.auditLog.create({
          data: {
            organizationId: organization.id,
            userId: user.id,
            action: AuditLogActions.REFERRAL_USED,
            metadata: {
              referralCode,
              referrerOrganizationId,
              timestamp: new Date().toISOString(),
            },
          },
        });
      }

      return {
        user,
        organization,
        onboarding,
        referral,
        accessToken,
        refreshToken,
      };
    });

    res.status(201).json({
      message: "User registered successfully",
      accessToken: registrationResult.accessToken,
      refreshToken: registrationResult.refreshToken,
      user: {
        id: registrationResult.user.id,
        firstName: registrationResult.user.firstName,
        lastName: registrationResult.user.lastName,
        email: registrationResult.user.email,
        emailVerified: true,
        role: registrationResult.user.role,
        organizationId: registrationResult.user.organizationId,
      },
      referral: registrationResult.referral
        ? {
            referralCode: registrationResult.referral.referralCode,
            status: registrationResult.referral.rewardStatus,
            message: "Referral linked successfully",
          }
        : null,
      onboarding: {
        step: registrationResult.onboarding.step,
        completed: registrationResult.onboarding.completed,
        progressPercentage: 20,
      },
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Registration failed", error: error.message });
  }
};

// Login controller
// Returns both access token and refresh token
// Supports multi-organization: user can specify which organization to log into
const login = async (req, res) => {
  try {
    const { email, password, organizationId } = req.body;

    // Validate user exists
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      // Log failed login attempt
      await createAuditLog(null, null, AuditLogActions.LOGIN, {
        email,
        ipAddress: req.ip,
        userAgent: req.get("user-agent"),
        success: false,
        reason: "User not found",
      });
      return res.status(401).json({ message: "Invalid email or password" });
    }

    // Compare password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      // Log failed login attempt
      await createAuditLog(user.organizationId, null, AuditLogActions.LOGIN, {
        email,
        ipAddress: req.ip,
        userAgent: req.get("user-agent"),
        success: false,
        reason: "Invalid password",
      });
      return res.status(401).json({ message: "Invalid email or password" });
    }

    // Determine active organization
    let activeOrganizationId = user.organizationId; // Default to primary org

    // If user specified an organization, validate they belong to it
    if (organizationId) {
      const userOrgs = await prisma.userOrganization.findMany({
        where: {
          userId: user.id,
          status: 'ACTIVE',
          leftAt: null
        },
        select: { organizationId: true }
      });

      const userOrgIds = userOrgs.map(uo => uo.organizationId);
      
      if (!userOrgIds.includes(organizationId)) {
        return res.status(403).json({ 
          message: "User does not have access to this organization",
          availableOrganizations: userOrgIds
        });
      }

      activeOrganizationId = organizationId;
    }

    // Generate access token with active organization context
    const accessToken = generateAccessToken(user, activeOrganizationId);

    // Generate refresh token (long-lived)
    const refreshToken = generateRefreshToken(user.id);

    // Calculate refresh token expiration (7 days)
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    // Store refresh token in database
    // This allows us to invalidate tokens if needed (logout, password change, etc)
    await prisma.refreshToken.create({
      data: {
        token: refreshToken,
        userId: user.id,
        expiresAt: expiresAt,
      },
    });

    // Get active organization details
    const activeOrg = await prisma.organization.findUnique({
      where: { id: activeOrganizationId },
      select: { id: true, name: true }
    });

    // Get all organizations user belongs to (for switching)
    const userOrganizations = await prisma.userOrganization.findMany({
      where: {
        userId: user.id,
        status: 'ACTIVE',
        leftAt: null
      },
      select: {
        organization: {
          select: { id: true, name: true }
        },
        role: true
      }
    });

    // Log successful login
    await createAuditLog(activeOrganizationId, user.id, AuditLogActions.LOGIN, {
      email,
      organizationId: activeOrganizationId,
      ipAddress: req.ip,
      userAgent: req.get("user-agent"),
      success: true,
    });

    // Return tokens to client
    // Access token: used for API requests
    // Refresh token: used to get new access tokens when expired
    res.status(200).json({
      message: "Login successful",
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        activeOrganizationId: activeOrganizationId,
        activeOrganization: activeOrg,
        organizations: userOrganizations.map(uo => ({
          id: uo.organization.id,
          name: uo.organization.name,
          role: uo.role
        }))
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Login failed", error: error.message });
  }
};

// Refresh Token controller
// Validates refresh token and returns new access token
const refreshAccessToken = async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(401).json({ message: "Refresh token is required" });
    }

    // Verify refresh token is valid
    const decoded = jwt.verify(refreshToken, REFRESH_TOKEN_SECRET);

    // Check if refresh token exists in database
    const storedToken = await prisma.refreshToken.findUnique({
      where: { token: refreshToken },
    });

    if (!storedToken) {
      return res
        .status(401)
        .json({ message: "Refresh token not found or has been revoked" });
    }

    // Check if refresh token has expired
    if (new Date() > storedToken.expiresAt) {
      return res.status(401).json({ message: "Refresh token has expired" });
    }

    // Generate new access token.
    // Refresh token only contains user id; fetch role/orgId for correct API authorization.
    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: {
        id: true,
        role: true,
        organizationId: true,
      },
    });

    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }

    const newAccessToken = generateAccessToken(user);

    res.status(200).json({
      message: "Access token refreshed successfully",
      accessToken: newAccessToken,
    });
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({ message: "Refresh token has expired" });
    }

    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({ message: "Invalid refresh token" });
    }

    res
      .status(500)
      .json({ message: "Token refresh failed", error: error.message });
  }
};

module.exports = { register, login, refreshAccessToken };
