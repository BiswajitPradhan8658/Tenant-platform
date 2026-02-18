const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

// Default industry features configuration
const DEFAULT_INDUSTRY_FEATURES = {
  SCHOOL: {
    name: "School Management",
    features: [
      "Student Management",
      "Attendance Tracking",
      "Fee Management",
      "Grade Book",
      "Library Management",
      "Transport Management",
      "Parent Portal",
      "Online Examinations",
      "Hostel Management",
      "Staff Management",
    ],
  },
  HOSPITAL: {
    name: "Hospital Management",
    features: [
      "Patient Records",
      "Appointment Scheduling",
      "Billing & Invoicing",
      "Pharmacy Management",
      "Lab Reports",
      "Doctor Schedule",
      "Ward Management",
      "Insurance Claims",
      "Emergency Services",
      "Medical History",
    ],
  },
  HRMS: {
    name: "HR Management System",
    features: [
      "Employee Database",
      "Payroll Management",
      "Leave Management",
      "Performance Review",
      "Recruitment",
      "Training Management",
      "Attendance & Timesheet",
      "Benefits Administration",
      "Employee Self-Service",
      "Compliance Tracking",
    ],
  },
  APARTMENT: {
    name: "Apartment/Society Management",
    features: [
      "Resident Management",
      "Maintenance Requests",
      "Society Billing",
      "Amenity Booking",
      "Visitor Management",
      "Security Management",
      "Parking Management",
      "Meeting Room Booking",
      "Notice Board",
      "Community Events",
    ],
  },
  SALON: {
    name: "Salon/Spa Management",
    features: [
      "Appointment Booking",
      "Customer Management",
      "Service Menu",
      "Inventory Management",
      "Staff Scheduling",
      "Point of Sale",
      "Loyalty Program",
      "Gift Cards",
      "Marketing Campaigns",
      "Analytics Dashboard",
    ],
  },
  WARRANTY: {
    name: "Card & Warranty Management",
    features: [
      "Warranty Card Generation",
      "Product Registration",
      "Claim Management",
      "Dealer Network",
      "QR Code Verification",
      "Expiry Tracking",
      "Customer Notifications",
      "Analytics & Reports",
      "API Integrations",
      "Multi-brand Support",
    ],
  },
  RETAIL: {
    name: "Retail Management",
    features: [
      "Point of Sale",
      "Inventory Management",
      "Customer CRM",
      "Supplier Management",
      "Purchase Orders",
      "Barcode Scanning",
      "Multi-store Support",
      "Loyalty Program",
      "E-commerce Integration",
      "Analytics",
    ],
  },
  RESTAURANT: {
    name: "Restaurant Management",
    features: [
      "Table Management",
      "POS System",
      "Menu Management",
      "Order Tracking",
      "Kitchen Display",
      "Inventory Control",
      "Staff Scheduling",
      "Customer Reservations",
      "Loyalty Program",
      "Analytics",
    ],
  },
  GYM: {
    name: "Gym/Fitness Management",
    features: [
      "Member Management",
      "Attendance Tracking",
      "Membership Plans",
      "Trainer Scheduling",
      "Class Booking",
      "Locker Management",
      "Sales & Invoicing",
      "Diet Plans",
      "Progress Tracking",
      "Marketing Tools",
    ],
  },
  GENERIC: {
    name: "Generic Business",
    features: [
      "User Management",
      "Basic CRM",
      "Task Management",
      "Document Storage",
      "Basic Reporting",
      "Email Integration",
      "Mobile App",
      "API Access",
      "Custom Fields",
      "Workflow Automation",
    ],
  },
};

// Seed industries
const seedIndustries = async () => {
  const industries = Object.entries(DEFAULT_INDUSTRY_FEATURES).map(
    ([key, value]) => ({
      name: key,
      description: value.name,
      features: JSON.stringify(value.features),
      isActive: true,
    }),
  );

  for (const industry of industries) {
    await prisma.industry.upsert({
      where: { name: industry.name },
      update: {},
      create: industry,
    });
  }
  console.log("Industries seeded successfully");
};

// Get all industries
const getAllIndustries = async () => {
  return await prisma.industry.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
  });
};

// Get industry by ID
const getIndustryById = async (id) => {
  return await prisma.industry.findUnique({
    where: { id },
  });
};

// Get industry by name
const getIndustryByName = async (name) => {
  return await prisma.industry.findUnique({
    where: { name },
  });
};

// Get industry features
const getIndustryFeatures = async (industryName) => {
  const industry = await prisma.industry.findUnique({
    where: { name: industryName },
  });

  if (!industry) {
    return null;
  }

  return {
    name: industry.name,
    description: industry.description,
    features:
      typeof industry.features === "string"
        ? JSON.parse(industry.features)
        : industry.features,
  };
};

// Enable module for organization
const enableOrganizationModule = async (organizationId, industryId) => {
  return await prisma.organizationModule.upsert({
    where: {
      organizationId_industryId: {
        organizationId,
        industryId,
      },
    },
    update: {
      enabled: true,
      enabledAt: new Date(),
    },
    create: {
      organizationId,
      industryId,
      enabled: true,
      enabledAt: new Date(),
    },
  });
};

// Disable module for organization
const disableOrganizationModule = async (organizationId, industryId) => {
  return await prisma.organizationModule.update({
    where: {
      organizationId_industryId: {
        organizationId,
        industryId,
      },
    },
    data: {
      enabled: false,
    },
  });
};

// Get enabled modules for organization
const getOrganizationModules = async (organizationId) => {
  return await prisma.organizationModule.findMany({
    where: {
      organizationId,
      enabled: true,
    },
    include: {
      industry: true,
    },
  });
};

module.exports = {
  seedIndustries,
  getAllIndustries,
  getIndustryById,
  getIndustryByName,
  getIndustryFeatures,
  enableOrganizationModule,
  disableOrganizationModule,
  getOrganizationModules,
  DEFAULT_INDUSTRY_FEATURES,
};
