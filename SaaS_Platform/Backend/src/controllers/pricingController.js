const asyncHandler = require("../utils/asyncHandler");
const pricingService = require("../services/pricingService");

// @desc    Get localized pricing for a country
// @route   GET /api/pricing/:country
// @access  Public
const getLocalizedPricing = asyncHandler(async (req, res) => {
  const { country } = req.params;
  const { plan } = req.query;

  const pricing = await pricingService.getLocalizedPricing(
    country,
    plan || "PRO",
  );

  if (!pricing) {
    return res.status(404).json({ message: "Pricing not found" });
  }

  res.json(pricing);
});

// @desc    Get all regional pricing
// @route   GET /api/pricing
// @access  Public
const getAllRegionalPricing = asyncHandler(async (req, res) => {
  const pricing = await pricingService.getAllRegionalPricing();
  res.json(pricing);
});

// @desc    Update regional pricing
// @route   PUT /api/pricing/:country
// @access  Private (Super Admin)
const updateRegionalPricing = asyncHandler(async (req, res) => {
  const { country } = req.params;
  const {
    currency,
    currencySymbol,
    planProMonthly,
    planProYearly,
    planEnterpriseMonthly,
    planEnterpriseYearly,
    discountPercent,
    isActive,
  } = req.body;

  const updated = await pricingService.updateRegionalPricing(country, {
    currency,
    currencySymbol,
    planProMonthly,
    planProYearly,
    planEnterpriseMonthly,
    planEnterpriseYearly,
    discountPercent,
    isActive,
  });

  res.json({
    message: "Pricing updated successfully",
    pricing: updated,
  });
});

// @desc    Seed regional pricing
// @route   POST /api/pricing/seed
// @access  Private (Super Admin)
const seedPricing = asyncHandler(async (req, res) => {
  await pricingService.seedRegionalPricing();
  res.json({ message: "Regional pricing seeded successfully" });
});

// @desc    Convert currency
// @route   POST /api/pricing/convert
// @access  Public
const convertCurrency = asyncHandler(async (req, res) => {
  const { amount, from, to } = req.body;

  if (!amount || !from || !to) {
    return res
      .status(400)
      .json({ message: "Amount, from, and to currencies are required" });
  }

  const converted = await pricingService.convertCurrency(amount, from, to);

  res.json({
    original: { amount, currency: from },
    converted: { amount: converted, currency: to },
  });
});

module.exports = {
  getLocalizedPricing,
  getAllRegionalPricing,
  updateRegionalPricing,
  seedPricing,
  convertCurrency,
};
