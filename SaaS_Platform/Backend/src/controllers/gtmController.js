const asyncHandler = require('../utils/asyncHandler');
const prisma = require('../config/prismaClient');

/**
 * GTM (Go-To-Market) Controller
 * Provides analytics and metrics for go-to-market strategy
 * SUPER_ADMIN only endpoints
 */

/**
 * Get region metrics grouped by country and plan
 * GET /api/gtm/region-metrics
 * Requires: SUPER_ADMIN role
 * Query params: startDate, endDate
 */
const getRegionMetrics = asyncHandler(async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    // Build date filter
    const dateFilter = {};
    if (startDate) {
      dateFilter.gte = new Date(startDate);
    }
    if (endDate) {
      if (!dateFilter.gte) dateFilter.lte = new Date(endDate);
      else dateFilter.lte = new Date(endDate);
    }

    const whereClause = {};
    if (Object.keys(dateFilter).length > 0) {
      whereClause.createdAt = dateFilter;
    }

    // Get all organizations with their subscriptions grouped by country and plan
    const organizations = await prisma.organization.findMany({
      where: whereClause,
      include: {
        subscriptions: {
          include: {
            plan: true
          }
        },
        users: {
          select: { id: true }
        },
        referralsAsReferred: {
          select: { id: true, rewardStatus: true }
        }
      }
    });

    // Group data by country and plan
    const metricsMap = new Map();

    organizations.forEach(org => {
      const country = org.country || 'GLOBAL';
      const subscription = org.subscriptions[0];
      const planName = subscription?.plan?.name || 'FREE';
      
      const key = `${country}-${planName}`;
      
      if (!metricsMap.has(key)) {
        metricsMap.set(key, {
          country,
          plan: planName,
          organizationCount: 0,
          userCount: 0,
          activeSubscriptions: 0,
          trialSubscriptions: 0,
          referralsReceived: 0,
          referralRewardsCompleted: 0
        });
      }

      const metrics = metricsMap.get(key);
      metrics.organizationCount += 1;
      metrics.userCount += org.users.length;

      // Count subscriptions by status
      if (subscription) {
        if (subscription.status === 'ACTIVE') {
          metrics.activeSubscriptions += 1;
        } else if (subscription.status === 'TRIAL') {
          metrics.trialSubscriptions += 1;
        }
      }

      // Count referrals
      metrics.referralsReceived += org.referralsAsReferred.length;
      metrics.referralRewardsCompleted += org.referralsAsReferred.filter(
        r => r.rewardStatus === 'COMPLETED'
      ).length;
    });

    // Convert map to array and sort by country and plan
    const metrics = Array.from(metricsMap.values())
      .sort((a, b) => {
        if (a.country !== b.country) {
          return a.country.localeCompare(b.country);
        }
        return a.plan.localeCompare(b.plan);
      });

    // Calculate totals
    const totals = {
      totalOrganizations: organizations.length,
      totalUsers: organizations.reduce((sum, org) => sum + org.users.length, 0),
      totalActiveSubscriptions: metrics.reduce((sum, m) => sum + m.activeSubscriptions, 0),
      totalTrialSubscriptions: metrics.reduce((sum, m) => sum + m.trialSubscriptions, 0),
      totalReferralsReceived: metrics.reduce((sum, m) => sum + m.referralsReceived, 0),
      countriesCount: new Set(metrics.map(m => m.country)).size,
      avgUsersPerOrg: Math.round((organizations.reduce((sum, org) => sum + org.users.length, 0) / organizations.length) * 100) / 100
    };

    res.status(200).json({
      message: 'Region metrics retrieved successfully',
      filters: {
        startDate: startDate || null,
        endDate: endDate || null
      },
      metrics,
      totals,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error fetching region metrics:', error);
    res.status(500).json({ message: 'Failed to fetch region metrics', error: error.message });
  }
});

/**
 * Get referral metrics grouped by country and plan
 * GET /api/gtm/referrals
 * Requires: SUPER_ADMIN role
 * Query params: status (PENDING/COMPLETED/FAILED), startDate, endDate
 */
const getReferralMetrics = asyncHandler(async (req, res) => {
  try {
    const { status, startDate, endDate } = req.query;

    // Build filters
    const dateFilter = {};
    if (startDate) {
      dateFilter.gte = new Date(startDate);
    }
    if (endDate) {
      if (!dateFilter.gte) dateFilter.lte = new Date(endDate);
      else dateFilter.lte = new Date(endDate);
    }

    const referralWhere = {};
    if (status) {
      referralWhere.rewardStatus = status;
    }
    if (Object.keys(dateFilter).length > 0) {
      referralWhere.createdAt = dateFilter;
    }

    // Get all referrals with organization details
    const referrals = await prisma.referral.findMany({
      where: referralWhere,
      include: {
        referrerOrganization: {
          select: {
            id: true,
            country: true,
            subscriptions: {
              select: { plan: { select: { name: true } } }
            }
          }
        },
        referredOrganization: {
          select: {
            id: true,
            country: true,
            subscriptions: {
              select: { plan: { select: { name: true } } }
            }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    // Group data by country and plan (of referrer)
    const metricsMap = new Map();
    let totalReferralsMade = 0;
    let totalReferralsCompleted = 0;
    let totalReferralsFailed = 0;

    const countriesSet = new Set();

    referrals.forEach(referral => {
      const referrerCountry = referral.referrerOrganization.country || 'GLOBAL';
      const referrerPlan = referral.referrerOrganization.subscriptions[0]?.plan?.name || 'FREE';
      
      const key = `${referrerCountry}-${referrerPlan}`;
      
      if (!metricsMap.has(key)) {
        metricsMap.set(key, {
          referrerCountry,
          referrerPlan,
          totalReferrals: 0,
          completedReferrals: 0,
          pendingReferrals: 0,
          failedReferrals: 0,
          uniqueReferrers: new Set(),
          uniqueReferred: new Set()
        });
      }

      const metrics = metricsMap.get(key);
      metrics.totalReferrals += 1;
      metrics.uniqueReferrers.add(referral.referrerOrganizationId);
      metrics.uniqueReferred.add(referral.referredOrganizationId);
      countriesSet.add(referrerCountry);

      // Count by status
      if (referral.rewardStatus === 'COMPLETED') {
        metrics.completedReferrals += 1;
        totalReferralsCompleted += 1;
      } else if (referral.rewardStatus === 'PENDING') {
        metrics.pendingReferrals += 1;
      } else if (referral.rewardStatus === 'FAILED') {
        metrics.failedReferrals += 1;
        totalReferralsFailed += 1;
      }
      totalReferralsMade += 1;
    });

    // Convert maps to arrays and calculate percentages
    const metrics = Array.from(metricsMap.values())
      .map(m => ({
        referrerCountry: m.referrerCountry,
        referrerPlan: m.referrerPlan,
        totalReferrals: m.totalReferrals,
        completedReferrals: m.completedReferrals,
        pendingReferrals: m.pendingReferrals,
        failedReferrals: m.failedReferrals,
        completionRate: ((m.completedReferrals / m.totalReferrals) * 100).toFixed(2) + '%',
        uniqueReferrers: m.uniqueReferrers.size,
        uniqueReferred: m.uniqueReferred.size
      }))
      .sort((a, b) => {
        if (a.referrerCountry !== b.referrerCountry) {
          return a.referrerCountry.localeCompare(b.referrerCountry);
        }
        return a.referrerPlan.localeCompare(b.referrerPlan);
      });

    // Calculate totals
    const totals = {
      totalReferralsMade,
      totalReferralsCompleted,
      totalReferralsPending: totalReferralsMade - totalReferralsCompleted - totalReferralsFailed,
      totalReferralsFailed,
      overallCompletionRate: totalReferralsMade > 0 
        ? ((totalReferralsCompleted / totalReferralsMade) * 100).toFixed(2) + '%'
        : '0%',
      countriesCount: countriesSet.size
    };

    res.status(200).json({
      message: 'Referral metrics retrieved successfully',
      filters: {
        status: status || 'all',
        startDate: startDate || null,
        endDate: endDate || null
      },
      metrics,
      totals,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error fetching referral metrics:', error);
    res.status(500).json({ message: 'Failed to fetch referral metrics', error: error.message });
  }
});

/**
 * Get combined GTM dashboard metrics
 * GET /api/gtm/dashboard
 * Requires: SUPER_ADMIN role
 */
const getDashboard = asyncHandler(async (req, res) => {
  try {
    // Get organization metrics
    const organizations = await prisma.organization.findMany({
      include: {
        subscriptions: { include: { plan: true } },
        users: { select: { id: true } },
        referralsAsReferrer: true,
        referralsAsReferred: true
      }
    });

    // Get subscription counts
    const subscriptions = await prisma.subscription.findMany({
      include: { plan: true }
    });

    // Get referral counts
    const referrals = await prisma.referral.findMany();

    // Basic counts
    const totalOrgs = organizations.length;
    const totalUsers = organizations.reduce((sum, org) => sum + org.users.length, 0);
    const activeSubscriptions = subscriptions.filter(s => s.status === 'ACTIVE').length;
    const totalReferrals = referrals.length;
    const completedReferrals = referrals.filter(r => r.rewardStatus === 'COMPLETED').length;

    // Plan breakdown
    const planBreakdown = {};
    subscriptions.forEach(sub => {
      const planName = sub.plan.name;
      if (!planBreakdown[planName]) {
        planBreakdown[planName] = { count: 0, activeCount: 0 };
      }
      planBreakdown[planName].count += 1;
      if (sub.status === 'ACTIVE') {
        planBreakdown[planName].activeCount += 1;
      }
    });

    // Top countries
    const countryStats = new Map();
    organizations.forEach(org => {
      const country = org.country || 'GLOBAL';
      if (!countryStats.has(country)) {
        countryStats.set(country, { orgs: 0, users: 0, referrals: 0 });
      }
      const stats = countryStats.get(country);
      stats.orgs += 1;
      stats.users += org.users.length;
      stats.referrals += org.referralsAsReferred.length;
    });

    const topCountries = Array.from(countryStats.entries())
      .map(([country, stats]) => ({ country, ...stats }))
      .sort((a, b) => b.orgs - a.orgs)
      .slice(0, 10);

    res.status(200).json({
      message: 'GTM dashboard retrieved successfully',
      summary: {
        totalOrganizations: totalOrgs,
        totalUsers,
        totalSubscriptions: subscriptions.length,
        activeSubscriptions,
        totalReferrals,
        completedReferrals,
        completionRate: totalReferrals > 0 
          ? ((completedReferrals / totalReferrals) * 100).toFixed(2) + '%'
          : '0%'
      },
      planBreakdown,
      topCountries,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error fetching GTM dashboard:', error);
    res.status(500).json({ message: 'Failed to fetch dashboard', error: error.message });
  }
});

module.exports = {
  getRegionMetrics,
  getReferralMetrics,
  getDashboard
};
