const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

// Lead scoring weights
const LEAD_SCORE_WEIGHTS = {
  WEBSITE: 10,
  PARTNER: 20,
  REFERRAL: 25,
  LINKEDIN: 15,
  GOOGLE: 10,
  CAMPAIGN: 20,
  COLD_OUTREACH: 5,
  OTHER: 5,
};

// Calculate lead score based on various factors
const calculateLeadScore = (leadData) => {
  let score = 0;

  // Base score from source
  score += LEAD_SCORE_WEIGHTS[leadData.source] || 5;

  // Score for having complete information
  if (leadData.firstName && leadData.lastName) score += 10;
  if (leadData.phone) score += 15;
  if (leadData.companyName) score += 10;
  if (leadData.industryTypeId) score += 10;
  if (leadData.country) score += 5;

  return Math.min(score, 100); // Max score is 100
};

// Create a new lead
const createLead = async (leadData) => {
  const score = calculateLeadScore(leadData);

  return await prisma.lead.create({
    data: {
      ...leadData,
      score,
    },
    include: {
      industry: true,
      partner: true,
    },
  });
};

// Get all leads with optional filters
const getAllLeads = async (filters = {}) => {
  const {
    status,
    source,
    partnerId,
    country,
    industryTypeId,
    minScore,
    page = 1,
    limit = 20,
  } = filters;

  const where = {};

  if (status) where.status = status;
  if (source) where.source = source;
  if (partnerId) where.partnerId = partnerId;
  if (country) where.country = country;
  if (industryTypeId) where.industryTypeId = industryTypeId;
  if (minScore) where.score = { gte: minScore };

  const [leads, total] = await Promise.all([
    prisma.lead.findMany({
      where,
      include: {
        industry: true,
        partner: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.lead.count({ where }),
  ]);

  return {
    leads,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

// Get lead by ID
const getLeadById = async (id) => {
  return await prisma.lead.findUnique({
    where: { id },
    include: {
      industry: true,
      partner: true,
    },
  });
};

// Get lead by email
const getLeadByEmail = async (email) => {
  return await prisma.lead.findFirst({
    where: { email: email.toLowerCase() },
    include: {
      industry: true,
      partner: true,
    },
  });
};

// Update lead
const updateLead = async (id, leadData) => {
  // Recalculate score if relevant fields changed
  const existingLead = await prisma.lead.findUnique({ where: { id } });
  const updatedData = { ...leadData };

  if (
    leadData.firstName ||
    leadData.lastName ||
    leadData.phone ||
    leadData.companyName ||
    leadData.industryTypeId ||
    leadData.country
  ) {
    const mergedData = { ...existingLead, ...leadData };
    updatedData.score = calculateLeadScore(mergedData);
  }

  return await prisma.lead.update({
    where: { id },
    data: updatedData,
    include: {
      industry: true,
      partner: true,
    },
  });
};

// Update lead status
const updateLeadStatus = async (id, status) => {
  const updateData = { status };

  if (status === "CONVERTED") {
    updateData.convertedAt = new Date();
  }

  return await prisma.lead.update({
    where: { id },
    data: updateData,
    include: {
      industry: true,
      partner: true,
    },
  });
};

// Convert lead to organization
const convertLead = async (leadId, organizationId) => {
  return await prisma.lead.update({
    where: { id: leadId },
    data: {
      status: "CONVERTED",
      convertedAt: new Date(),
      convertedOrgId: organizationId,
    },
  });
};

// Delete lead
const deleteLead = async (id) => {
  return await prisma.lead.delete({
    where: { id },
  });
};

// Get lead statistics
const getLeadStats = async (filters = {}) => {
  const { partnerId, startDate, endDate } = filters;

  const where = {};
  if (partnerId) where.partnerId = partnerId;
  if (startDate || endDate) {
    where.createdAt = {};
    if (startDate) where.createdAt.gte = new Date(startDate);
    if (endDate) where.createdAt.lte = new Date(endDate);
  }

  const [total, byStatus, bySource, avgScore] = await Promise.all([
    prisma.lead.count({ where }),
    prisma.lead.groupBy({
      by: ["status"],
      where,
      _count: { status: true },
    }),
    prisma.lead.groupBy({
      by: ["source"],
      where,
      _count: { source: true },
    }),
    prisma.lead.aggregate({
      where,
      _avg: { score: true },
    }),
  ]);

  return {
    total,
    byStatus: byStatus.map((s) => ({
      status: s.status,
      count: s._count.status,
    })),
    bySource: bySource.map((s) => ({
      source: s.source,
      count: s._count.source,
    })),
    avgScore: avgScore._avg.score || 0,
  };
};

// Assign lead to partner
const assignLeadToPartner = async (leadId, partnerId) => {
  return await prisma.lead.update({
    where: { id: leadId },
    data: { partnerId },
  });
};

module.exports = {
  createLead,
  getAllLeads,
  getLeadById,
  getLeadByEmail,
  updateLead,
  updateLeadStatus,
  convertLead,
  deleteLead,
  getLeadStats,
  assignLeadToPartner,
  calculateLeadScore,
  LEAD_SCORE_WEIGHTS,
};
