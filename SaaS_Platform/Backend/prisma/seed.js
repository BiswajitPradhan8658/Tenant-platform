const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting database seed...\n");

  try {
    // ============================================
    // SEED PLANS
    // ============================================
    console.log("📋 Seeding Plans...");
    await prisma.plan.upsert({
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

    await prisma.plan.upsert({
      where: { name: "PRO" },
      update: {},
      create: {
        name: "PRO",
        priceMonthly: 29,
        priceYearly: 290,
        maxUsers: 50,
        isActive: true,
      },
    });

    await prisma.plan.upsert({
      where: { name: "ENTERPRISE" },
      update: {},
      create: {
        name: "ENTERPRISE",
        priceMonthly: 99,
        priceYearly: 990,
        maxUsers: 500,
        isActive: true,
      },
    });

    console.log("✅ Plans seeded\n");

    // ============================================
    // SEED INDUSTRIES
    // ============================================
    console.log("🏢 Seeding Industries...");
    
    const industries = [
      {
        name: "SCHOOL",
        description: "School Management System",
      },
      {
        name: "HOSPITAL",
        description: "Hospital & Healthcare Management",
      },
      {
        name: "HRMS",
        description: "Human Resources Management System",
      },
      {
        name: "APARTMENT",
        description: "Apartment & Society Management",
      },
      {
        name: "SALON",
        description: "Salon & Spa Management",
      },
      {
        name: "WARRANTY",
        description: "Product & Warranty Management",
      },
      {
        name: "RETAIL",
        description: "Retail & E-commerce Management",
      },
      {
        name: "RESTAURANT",
        description: "Restaurant & Food Service Management",
      },
      {
        name: "GYM",
        description: "Gym & Fitness Management",
      },
      {
        name: "GENERIC",
        description: "Generic Business Management",
      },
    ];

    for (const industry of industries) {
      await prisma.industry.upsert({
        where: { name: industry.name },
        update: {},
        create: {
          name: industry.name,
          description: industry.description,
          features: getIndustryFeatures(industry.name),
          isActive: true,
        },
      });
    }

    console.log("✅ Industries seeded\n");

    // ============================================
    // SEED REGIONAL PRICING
    // ============================================
    console.log("💰 Seeding Regional Pricing...");
    
    const regionalPricings = [
      {
        country: "US",
        countryName: "United States",
        currency: "USD",
        currencySymbol: "$",
        planProMonthly: 29,
        planProYearly: 290,
        planEnterpriseMonthly: 99,
        planEnterpriseYearly: 990,
      },
      {
        country: "IN",
        countryName: "India",
        currency: "INR",
        currencySymbol: "₹",
        planProMonthly: 999,
        planProYearly: 9999,
        planEnterpriseMonthly: 4999,
        planEnterpriseYearly: 49999,
      },
      {
        country: "GB",
        countryName: "United Kingdom",
        currency: "GBP",
        currencySymbol: "£",
        planProMonthly: 24,
        planProYearly: 240,
        planEnterpriseMonthly: 79,
        planEnterpriseYearly: 790,
      },
      {
        country: "BD",
        countryName: "Bangladesh",
        currency: "BDT",
        currencySymbol: "৳",
        planProMonthly: 1200,
        planProYearly: 12000,
        planEnterpriseMonthly: 6000,
        planEnterpriseYearly: 60000,
      },
      {
        country: "CA",
        countryName: "Canada",
        currency: "CAD",
        currencySymbol: "C$",
        planProMonthly: 39,
        planProYearly: 390,
        planEnterpriseMonthly: 129,
        planEnterpriseYearly: 1290,
      },
      {
        country: "AU",
        countryName: "Australia",
        currency: "AUD",
        currencySymbol: "A$",
        planProMonthly: 49,
        planProYearly: 490,
        planEnterpriseMonthly: 159,
        planEnterpriseYearly: 1590,
      },
    ];

    for (const pricing of regionalPricings) {
      await prisma.regionalPricing.upsert({
        where: { country: pricing.country },
        update: {
          planProMonthly: pricing.planProMonthly,
          planProYearly: pricing.planProYearly,
          planEnterpriseMonthly: pricing.planEnterpriseMonthly,
          planEnterpriseYearly: pricing.planEnterpriseYearly,
        },
        create: pricing,
      });
    }

    console.log("✅ Regional Pricing seeded\n");

    // ============================================
    // SEED SOCIAL PROOF
    // ============================================
    console.log("🏆 Seeding Social Proof...");
    
    const socialProofs = [
      {
        country: "IN",
        countryName: "India",
        totalClients: 500,
        totalUsers: 50000,
        industriesServed: 10,
        avgSatisfaction: 4.8,
      },
      {
        country: "US",
        countryName: "United States",
        totalClients: 300,
        totalUsers: 30000,
        industriesServed: 9,
        avgSatisfaction: 4.7,
      },
      {
        country: "GB",
        countryName: "United Kingdom",
        totalClients: 150,
        totalUsers: 15000,
        industriesServed: 8,
        avgSatisfaction: 4.6,
      },
      {
        country: "BD",
        countryName: "Bangladesh",
        totalClients: 200,
        totalUsers: 20000,
        industriesServed: 9,
        avgSatisfaction: 4.9,
      },
      {
        country: "CA",
        countryName: "Canada",
        totalClients: 100,
        totalUsers: 10000,
        industriesServed: 7,
        avgSatisfaction: 4.6,
      },
      {
        country: "AU",
        countryName: "Australia",
        totalClients: 80,
        totalUsers: 8000,
        industriesServed: 6,
        avgSatisfaction: 4.5,
      },
    ];

    for (const proof of socialProofs) {
      await prisma.socialProof.upsert({
        where: { country: proof.country },
        update: {
          totalClients: proof.totalClients,
          totalUsers: proof.totalUsers,
          industriesServed: proof.industriesServed,
          avgSatisfaction: proof.avgSatisfaction,
        },
        create: proof,
      });
    }

    console.log("✅ Social Proof seeded\n");

    // ============================================
    // SEED FEATURE FLAGS
    // ============================================
    console.log("🚩 Seeding Feature Flags...");
    
    const featureFlags = [
      {
        name: "AUDIT_LOGGING",
        enabled: true,
        rolloutRegions: ["GLOBAL"],
        enabledCountries: [],
        disabledCountries: [],
      },
      {
        name: "EMAIL_VERIFICATION",
        enabled: true,
        rolloutRegions: ["GLOBAL"],
        enabledCountries: [],
        disabledCountries: [],
      },
      {
        name: "REFERRAL_TRACKING",
        enabled: true,
        rolloutRegions: ["GLOBAL"],
        enabledCountries: [],
        disabledCountries: [],
      },
      {
        name: "TWO_FACTOR_AUTH",
        enabled: false,
        rolloutRegions: [],
        enabledCountries: ["US", "GB", "CA"],
        disabledCountries: [],
      },
      {
        name: "ADVANCED_ANALYTICS",
        enabled: true,
        rolloutRegions: ["GLOBAL"],
        enabledCountries: [],
        disabledCountries: [],
      },
      {
        name: "CUSTOM_BRANDING",
        enabled: true,
        rolloutRegions: ["GLOBAL"],
        enabledCountries: [],
        disabledCountries: [],
      },
    ];

    for (const flag of featureFlags) {
      await prisma.featureFlag.upsert({
        where: { name: flag.name },
        update: {
          enabled: flag.enabled,
          rolloutRegions: flag.rolloutRegions,
          enabledCountries: flag.enabledCountries,
          disabledCountries: flag.disabledCountries,
        },
        create: flag,
      });
    }

    console.log("✅ Feature Flags seeded\n");

    // ============================================
    // SEED CASE STUDIES
    // ============================================
    console.log("📚 Seeding Case Studies...");
    
    const caseStudies = [
      {
        title: "XYZ School Increases Student Engagement by 45%",
        industry: { connect: { name: "SCHOOL" } },
        country: "IN",
        organizationName: "XYZ Senior Secondary School",
        problemStatement: "Manual attendance and grade management was time-consuming",
        solution: "Implemented digital attendance and automated grade calculation system",
        results: { improvement: "45%", timeSaved: "20 hours/week" },
        testimonial: "Transformed our operations completely",
        testimonialAuthor: "Principal Sharma",
        testimonialRole: "School Principal",
        slug: "xyz-school-engagement",
        isPublic: true,
        isFeatured: true,
      },
      {
        title: "ABC Hospital Reduces Patient Wait Time by 60%",
        industry: { connect: { name: "HOSPITAL" } },
        country: "US",
        organizationName: "ABC Medical Center",
        problemStatement: "Long patient queues and manual appointment scheduling",
        solution: "Deployed online appointment system with instant confirmations",
        results: { reduction: "60%", satisfactionIncrease: "35%" },
        testimonial: "Best decision for our hospital",
        testimonialAuthor: "Dr. Johnson",
        testimonialRole: "Hospital Administrator",
        slug: "abc-hospital-wait-time",
        isPublic: true,
        isFeatured: true,
      },
      {
        title: "DEF Retail Company Increases Sales by 120%",
        industry: { connect: { name: "RETAIL" } },
        country: "GB",
        organizationName: "DEF Retail Group",
        problemStatement: "Inventory tracking and sales reporting was manual and error-prone",
        solution: "Automated inventory management with real-time analytics",
        results: { salesIncrease: "120%", inventoryAccuracy: "99.8%" },
        testimonial: "Game-changing platform",
        testimonialAuthor: "CEO Robert",
        testimonialRole: "CEO",
        slug: "def-retail-sales",
        isPublic: true,
        isFeatured: false,
      },
      {
        title: "GHI Fitness Studio Improves Member Retention by 75%",
        industry: { connect: { name: "GYM" } },
        country: "CA",
        organizationName: "GHI Fitness Studio",
        problemStatement: "Member management and class scheduling was outdated",
        solution: "Modern member app with class booking and progress tracking",
        results: { retention: "75%", engagement: "85%" },
        testimonial: "Our members love the new system",
        testimonialAuthor: "Manager Lisa",
        testimonialRole: "Fitness Manager",
        slug: "ghi-fitness-retention",
        isPublic: true,
        isFeatured: false,
      },
    ];

    for (const caseStudy of caseStudies) {
      await prisma.caseStudy.upsert({
        where: { slug: caseStudy.slug },
        update: {},
        create: caseStudy,
      });
    }

    console.log("✅ Case Studies seeded\n");

    // ============================================
    // SEED PARTNERS
    // ============================================
    console.log("🤝 Seeding Sample Partners...");
    
    const partners = [
      {
        name: "Tech Solutions Inc",
        email: "sales@techsolutions.com",
        phone: "+1-800-123-4567",
        company: "Tech Solutions",
        tier: "GOLD",
        commissionRate: 25,
        isActive: true,
        isApproved: true,
        approvedAt: new Date(),
      },
      {
        name: "Digital Dynamics",
        email: "info@digitaldynamics.com",
        phone: "+44-20-1234-5678",
        company: "Digital Dynamics Ltd",
        tier: "SILVER",
        commissionRate: 20,
        isActive: true,
        isApproved: true,
        approvedAt: new Date(),
      },
      {
        name: "Innovation Partners",
        email: "contact@innovationpartners.com",
        phone: "+1-866-999-8888",
        company: "Innovation Partners",
        tier: "BRONZE",
        commissionRate: 15,
        isActive: true,
        isApproved: true,
        approvedAt: new Date(),
      },
    ];

    for (const partner of partners) {
      await prisma.partner.upsert({
        where: { email: partner.email },
        update: {},
        create: partner,
      });
    }

    console.log("✅ Partners seeded\n");

    // ============================================
    // SEED AUDIT LOGS
    // ============================================
    console.log("📊 Seeding Audit Logs...");
    
    // Get an organization and user for audit logs
    const org = await prisma.organization.findFirst();
    const user = await prisma.user.findFirst();
    
    if (org && user) {
      const auditLogActions = [
        'LOGIN',
        'LOGOUT',
        'ORGANIZATION_UPDATE',
        'ORGANIZATION_CREATE',
        'SUBSCRIPTION_CHANGE',
        'ROLE_CHANGE',
        'USER_CREATE',
        'USER_UPDATE',
        'USER_DELETE',
        'PARTNER_CREATE',
        'EMAIL_VERIFICATION',
        'REFERRAL_CODE_GENERATED',
        'REFERRAL_CREATED',
        'REFERRAL_USED',
        'FEATURE_FLAG_ACCESS',
      ];

      const ipAddresses = [
        '192.168.1.100',
        '192.168.1.101',
        '192.168.1.102',
        '203.45.67.89',
        '203.45.67.90',
      ];

      const now = new Date();
      
      // Create 30 sample audit logs over the last 7 days
      for (let i = 0; i < 30; i++) {
        const daysAgo = Math.floor(i / 5);
        const timestamp = new Date(now);
        timestamp.setDate(timestamp.getDate() - daysAgo);
        timestamp.setHours(Math.floor(Math.random() * 24));
        timestamp.setMinutes(Math.floor(Math.random() * 60));

        const action = auditLogActions[Math.floor(Math.random() * auditLogActions.length)];
        const ipAddress = ipAddresses[Math.floor(Math.random() * ipAddresses.length)];

        await prisma.auditLog.create({
          data: {
            organizationId: org.id,
            userId: user.id,
            action,
            ipAddress,
            userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            metadata: {
              action: action,
              timestamp: timestamp.toISOString(),
              details: `Sample ${action} action`,
            },
            createdAt: timestamp,
          },
        });
      }
    }

    console.log("✅ Audit Logs seeded\n");

    console.log("✨ Database seed completed successfully!\n");
  } catch (error) {
    console.error("❌ Error seeding database:", error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

function getIndustryFeatures(industryType) {
  const features = {
    SCHOOL: [
      "Student Management",
      "Attendance Tracking",
      "Fee Management",
      "Grade Book",
      "Parent Portal",
    ],
    HOSPITAL: [
      "Patient Records",
      "Appointment Scheduling",
      "Billing & Invoicing",
      "Pharmacy Management",
      "Lab Reports",
    ],
    HRMS: [
      "Employee Database",
      "Payroll Management",
      "Leave Management",
      "Performance Review",
      "Recruitment",
    ],
    APARTMENT: [
      "Resident Management",
      "Maintenance Requests",
      "Billing",
      "Amenity Booking",
      "Security Management",
    ],
    SALON: [
      "Appointment Booking",
      "Customer Management",
      "Inventory Management",
      "Staff Scheduling",
      "Point of Sale",
    ],
    WARRANTY: [
      "Warranty Card Generation",
      "Product Registration",
      "Claim Management",
      "QR Code Verification",
      "Analytics",
    ],
    RETAIL: [
      "Point of Sale",
      "Inventory Management",
      "Customer CRM",
      "Multi-store Support",
      "Analytics",
    ],
    RESTAURANT: [
      "Table Management",
      "POS System",
      "Menu Management",
      "Order Tracking",
      "Kitchen Display",
    ],
    GYM: [
      "Member Management",
      "Attendance Tracking",
      "Class Booking",
      "Trainer Scheduling",
      "Progress Tracking",
    ],
    GENERIC: ["User Management", "Basic CRM", "Task Management", "Reporting"],
  };

  return features[industryType] || [];
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
