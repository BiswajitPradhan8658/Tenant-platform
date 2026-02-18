const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

// ============================================
// CASE STUDY METHODS
// ============================================

// Create a case study
const createCaseStudy = async (caseStudyData) => {
  const { slug } = caseStudyData;

  // Generate slug if not provided
  const finalSlug =
    slug ||
    `${caseStudyData.organizationName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now()}`;

  return await prisma.caseStudy.create({
    data: {
      ...caseStudyData,
      slug: finalSlug,
    },
    include: {
      industry: true,
    },
  });
};

// Get all case studies
const getAllCaseStudies = async (filters = {}) => {
  const {
    industryTypeId,
    country,
    isPublic,
    isFeatured,
    page = 1,
    limit = 20,
  } = filters;

  const where = {};

  if (industryTypeId) where.industryTypeId = industryTypeId;
  if (country) where.country = country;
  if (isPublic !== undefined) where.isPublic = isPublic;
  if (isFeatured !== undefined) where.isFeatured = isFeatured;

  const [caseStudies, total] = await Promise.all([
    prisma.caseStudy.findMany({
      where,
      include: {
        industry: {
          select: {
            id: true,
            name: true,
            description: true,
          },
        },
      },
      orderBy: { publishedAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.caseStudy.count({ where }),
  ]);

  return {
    caseStudies,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

// Get case study by ID
const getCaseStudyById = async (id) => {
  return await prisma.caseStudy.findUnique({
    where: { id },
    include: {
      industry: true,
    },
  });
};

// Get case study by slug
const getCaseStudyBySlug = async (slug) => {
  return await prisma.caseStudy.findUnique({
    where: { slug },
    include: {
      industry: true,
    },
  });
};

// Update case study
const updateCaseStudy = async (id, caseStudyData) => {
  return await prisma.caseStudy.update({
    where: { id },
    data: caseStudyData,
    include: {
      industry: true,
    },
  });
};

// Delete case study
const deleteCaseStudy = async (id) => {
  return await prisma.caseStudy.delete({
    where: { id },
  });
};

// Publish case study
const publishCaseStudy = async (id) => {
  return await prisma.caseStudy.update({
    where: { id },
    data: {
      isPublic: true,
      publishedAt: new Date(),
    },
  });
};

// ============================================
// SOCIAL PROOF METHODS
// ============================================

// Get social proof by country
const getSocialProofByCountry = async (country) => {
  return await prisma.socialProof.findUnique({
    where: { country },
  });
};

// Get all social proofs
const getAllSocialProofs = async () => {
  return await prisma.socialProof.findMany({
    orderBy: { totalClients: "desc" },
  });
};

// Update social proof
const updateSocialProof = async (country, data) => {
  return await prisma.socialProof.upsert({
    where: { country },
    update: data,
    create: {
      country,
      ...data,
    },
  });
};

// Get global social proof stats
const getGlobalSocialProof = async () => {
  const socialProofs = await prisma.socialProof.findMany();

  return {
    totalClients: socialProofs.reduce((sum, sp) => sum + sp.totalClients, 0),
    totalUsers: socialProofs.reduce((sum, sp) => sum + sp.totalUsers, 0),
    totalIndustries: socialProofs.reduce(
      (sum, sp) => sum + sp.industriesServed,
      0,
    ),
    avgSatisfaction:
      socialProofs.length > 0
        ? socialProofs.reduce((sum, sp) => sum + sp.avgSatisfaction, 0) /
          socialProofs.length
        : 0,
    countries: socialProofs.length,
  };
};

// Seed default social proofs
const seedSocialProofs = async () => {
  const defaultProofs = [
    {
      country: "IN",
      countryName: "India",
      totalClients: 150,
      totalUsers: 15000,
      industriesServed: 8,
      avgSatisfaction: 4.5,
    },
    {
      country: "BD",
      countryName: "Bangladesh",
      totalClients: 45,
      totalUsers: 4500,
      industriesServed: 6,
      avgSatisfaction: 4.3,
    },
    {
      country: "NG",
      countryName: "Nigeria",
      totalClients: 30,
      totalUsers: 3000,
      industriesServed: 5,
      avgSatisfaction: 4.2,
    },
    {
      country: "KE",
      countryName: "Kenya",
      totalClients: 25,
      totalUsers: 2500,
      industriesServed: 5,
      avgSatisfaction: 4.4,
    },
    {
      country: "ID",
      countryName: "Indonesia",
      totalClients: 35,
      totalUsers: 3500,
      industriesServed: 6,
      avgSatisfaction: 4.3,
    },
    {
      country: "PH",
      countryName: "Philippines",
      totalClients: 28,
      totalUsers: 2800,
      industriesServed: 5,
      avgSatisfaction: 4.1,
    },
    {
      country: "US",
      countryName: "United States",
      totalClients: 50,
      totalUsers: 5000,
      industriesServed: 9,
      avgSatisfaction: 4.6,
    },
    {
      country: "GB",
      countryName: "United Kingdom",
      totalClients: 20,
      totalUsers: 2000,
      industriesServed: 6,
      avgSatisfaction: 4.5,
    },
  ];

  for (const proof of defaultProofs) {
    await prisma.socialProof.upsert({
      where: { country: proof.country },
      update: proof,
      create: proof,
    });
  }

  console.log("Social proofs seeded successfully");
};

module.exports = {
  // Case Study
  createCaseStudy,
  getAllCaseStudies,
  getCaseStudyById,
  getCaseStudyBySlug,
  updateCaseStudy,
  deleteCaseStudy,
  publishCaseStudy,
  // Social Proof
  getSocialProofByCountry,
  getAllSocialProofs,
  updateSocialProof,
  getGlobalSocialProof,
  seedSocialProofs,
};
