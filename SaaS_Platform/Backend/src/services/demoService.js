const { v4: uuidv4 } = require("uuid");
const prisma = require("../config/prismaClient");
const organizationService = require("./organizationService");
const subscriptionService = require("./subscriptionService");

// Default demo expiration (in hours)
const DEMO_EXPIRATION_HOURS = 72;

// Demo data templates by industry
const DEMO_DATA_TEMPLATES = {
  SCHOOL: {
    students: 50,
    staff: 15,
    classes: 10,
    subjects: 8,
  },
  HOSPITAL: {
    patients: 30,
    doctors: 8,
    departments: 5,
    beds: 50,
  },
  HRMS: {
    employees: 100,
    departments: 8,
    leaveTypes: 5,
  },
  APARTMENT: {
    units: 50,
    residents: 150,
    staff: 10,
    amenities: 8,
  },
  SALON: {
    customers: 100,
    services: 15,
    staff: 8,
  },
  WARRANTY: {
    products: 50,
    dealers: 10,
    claims: 20,
  },
  RETAIL: {
    products: 200,
    categories: 10,
    suppliers: 15,
  },
  RESTAURANT: {
    tables: 20,
    menuItems: 50,
    staff: 15,
  },
  GYM: {
    members: 100,
    trainers: 8,
    classes: 12,
  },
  GENERIC: {
    users: 20,
    records: 100,
  },
};

// Create demo organization
const createDemoOrganization = async (demoData) => {
  const {
    email,
    firstName,
    lastName,
    companyName,
    phone,
    industryTypeId,
    country,
    language,
    timezone,
  } = demoData;

  // Generate unique organization name
  const orgName = companyName || `${firstName || email}'s Organization`;
  const uniqueSuffix = uuidv4().slice(0, 8);
  const finalOrgName = `${orgName}-${uniqueSuffix}`;

  // Create organization
  const orgResult = await organizationService.createOrganization({
    name: finalOrgName,
    country: country || "US",
    currency: getCurrencyByCountry(country),
    timezone: timezone || "UTC",
    language: language || "en",
    industryType: industryTypeId,
  });

  if (!orgResult.success) {
    throw new Error(`Failed to create organization: ${orgResult.message}`);
  }

  const organization = orgResult.data;

  // Create subscription with trial
  const subResult = await subscriptionService.createSubscription({
    organizationId: organization.id,
    planName: "PRO",
    isTrial: true,
  });

  if (!subResult.success) {
    throw new Error(`Failed to create subscription: ${subResult.message}`);
  }

  // Calculate expiration
  const expiresAt = new Date();
  expiresAt.setHours(expiresAt.getHours() + DEMO_EXPIRATION_HOURS);

  // Get demo data template
  const industryType = industryTypeId;
  const demoTemplate =
    DEMO_DATA_TEMPLATES[industryType] || DEMO_DATA_TEMPLATES.GENERIC;

  // Create demo record
  const demo = await prisma.demo.create({
    data: {
      email: email.toLowerCase(),
      firstName,
      lastName,
      companyName,
      phone,
      industryTypeId,
      country,
      language: language || "en",
      timezone: timezone || "UTC",
      expiresAt,
      organizationId: organization.id,
      status: "ACTIVE",
      demoData: demoTemplate,
    },
    include: {
      industry: true,
      organization: true,
    },
  });

  return demo;
};

// Get currency by country
const getCurrencyByCountry = (country) => {
  const currencyMap = {
    IN: "INR",
    BD: "BDT",
    US: "USD",
    GB: "GBP",
    NG: "NGN",
    KE: "KES",
    BR: "BRL",
    MX: "MXN",
    ID: "IDR",
    PH: "PHP",
    VN: "VND",
    PK: "PKR",
  };
  return currencyMap[country] || "USD";
};

// Get all demos
const getAllDemos = async (filters = {}) => {
  const { status, industryTypeId, country, page = 1, limit = 20 } = filters;

  const where = {};
  if (status) where.status = status;
  if (industryTypeId) where.industryTypeId = industryTypeId;
  if (country) where.country = country;

  const [demos, total] = await Promise.all([
    prisma.demo.findMany({
      where,
      include: {
        industry: true,
        organization: true,
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.demo.count({ where }),
  ]);

  return {
    demos,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

// Get demo by ID
const getDemoById = async (id) => {
  return await prisma.demo.findUnique({
    where: { id },
    include: {
      industry: true,
      organization: true,
    },
  });
};

// Get demo by email
const getDemoByEmail = async (email) => {
  return await prisma.demo.findFirst({
    where: { email: email.toLowerCase() },
    include: {
      industry: true,
      organization: true,
    },
    orderBy: { createdAt: "desc" },
  });
};

// Update demo status
const updateDemoStatus = async (id, status) => {
  return await prisma.demo.update({
    where: { id },
    data: { status },
    include: {
      industry: true,
      organization: true,
    },
  });
};

// Expire demos that have passed their expiration date
const expireDemos = async () => {
  const now = new Date();

  const result = await prisma.demo.updateMany({
    where: {
      status: "ACTIVE",
      expiresAt: { lt: now },
    },
    data: {
      status: "EXPIRED",
    },
  });

  return result.count;
};

// Get demo statistics
const getDemoStats = async () => {
  const now = new Date();
  const thirtyDaysAgo = new Date(now);
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const [total, active, expired, converted, recentStats] = await Promise.all([
    prisma.demo.count(),
    prisma.demo.count({ where: { status: "ACTIVE" } }),
    prisma.demo.count({ where: { status: "EXPIRED" } }),
    prisma.demo.count({ where: { status: "CONVERTED" } }),
    prisma.demo.groupBy({
      by: ["status"],
      where: { createdAt: { gte: thirtyDaysAgo } },
      _count: { status: true },
    }),
  ]);

  return {
    total,
    active,
    expired,
    converted,
    conversionRate: total > 0 ? ((converted / total) * 100).toFixed(2) : 0,
    recentByStatus: recentStats.map((s) => ({
      status: s.status,
      count: s._count.status,
    })),
  };
};

module.exports = {
  createDemoOrganization,
  getAllDemos,
  getDemoById,
  getDemoByEmail,
  updateDemoStatus,
  expireDemos,
  getDemoStats,
  DEMO_EXPIRATION_HOURS,
  DEMO_DATA_TEMPLATES,
};
