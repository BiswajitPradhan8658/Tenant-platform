const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

// Regional pricing configuration
const DEFAULT_REGIONAL_PRICING = [
  // Asia Pacific
  {
    country: "IN",
    countryName: "India",
    currency: "INR",
    currencySymbol: "₹",
    planProMonthly: 999,
    planProYearly: 9999,
    planEnterpriseMonthly: 4999,
    planEnterpriseYearly: 49999,
    discountPercent: 0,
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
    discountPercent: 0,
  },
  {
    country: "PK",
    countryName: "Pakistan",
    currency: "PKR",
    currencySymbol: "₨",
    planProMonthly: 4500,
    planProYearly: 45000,
    planEnterpriseMonthly: 22500,
    planEnterpriseYearly: 225000,
    discountPercent: 0,
  },
  {
    country: "ID",
    countryName: "Indonesia",
    currency: "IDR",
    currencySymbol: "Rp",
    planProMonthly: 450000,
    planProYearly: 4500000,
    planEnterpriseMonthly: 2250000,
    planEnterpriseYearly: 22500000,
    discountPercent: 0,
  },
  {
    country: "PH",
    countryName: "Philippines",
    currency: "PHP",
    currencySymbol: "₱",
    planProMonthly: 1600,
    planProYearly: 16000,
    planEnterpriseMonthly: 8000,
    planEnterpriseYearly: 80000,
    discountPercent: 0,
  },
  {
    country: "VN",
    countryName: "Vietnam",
    currency: "VND",
    currencySymbol: "₫",
    planProMonthly: 700000,
    planProYearly: 7000000,
    planEnterpriseMonthly: 3500000,
    planEnterpriseYearly: 35000000,
    discountPercent: 0,
  },
  {
    country: "TH",
    countryName: "Thailand",
    currency: "THB",
    currencySymbol: "฿",
    planProMonthly: 1000,
    planProYearly: 10000,
    planEnterpriseMonthly: 5000,
    planEnterpriseYearly: 50000,
    discountPercent: 0,
  },
  {
    country: "MY",
    countryName: "Malaysia",
    currency: "MYR",
    currencySymbol: "RM",
    planProMonthly: 130,
    planProYearly: 1300,
    planEnterpriseMonthly: 650,
    planEnterpriseYearly: 6500,
    discountPercent: 0,
  },
  {
    country: "SG",
    countryName: "Singapore",
    currency: "SGD",
    currencySymbol: "S$",
    planProMonthly: 40,
    planProYearly: 400,
    planEnterpriseMonthly: 200,
    planEnterpriseYearly: 2000,
    discountPercent: 0,
  },

  // Africa
  {
    country: "NG",
    countryName: "Nigeria",
    currency: "NGN",
    currencySymbol: "₦",
    planProMonthly: 12000,
    planProYearly: 120000,
    planEnterpriseMonthly: 60000,
    planEnterpriseYearly: 600000,
    discountPercent: 0,
  },
  {
    country: "KE",
    countryName: "Kenya",
    currency: "KES",
    currencySymbol: "KSh",
    planProMonthly: 3500,
    planProYearly: 35000,
    planEnterpriseMonthly: 17500,
    planEnterpriseYearly: 175000,
    discountPercent: 0,
  },
  {
    country: "ZA",
    countryName: "South Africa",
    currency: "ZAR",
    currencySymbol: "R",
    planProMonthly: 550,
    planProYearly: 5500,
    planEnterpriseMonthly: 2750,
    planEnterpriseYearly: 27500,
    discountPercent: 0,
  },
  {
    country: "GH",
    countryName: "Ghana",
    currency: "GHS",
    currencySymbol: "₵",
    planProMonthly: 180,
    planProYearly: 1800,
    planEnterpriseMonthly: 900,
    planEnterpriseYearly: 9000,
    discountPercent: 0,
  },
  {
    country: "EG",
    countryName: "Egypt",
    currency: "EGP",
    currencySymbol: "E£",
    planProMonthly: 1500,
    planProYearly: 15000,
    planEnterpriseMonthly: 7500,
    planEnterpriseYearly: 75000,
    discountPercent: 0,
  },

  // Middle East
  {
    country: "AE",
    countryName: "United Arab Emirates",
    currency: "AED",
    currencySymbol: "د.إ",
    planProMonthly: 110,
    planProYearly: 1100,
    planEnterpriseMonthly: 550,
    planEnterpriseYearly: 5500,
    discountPercent: 0,
  },
  {
    country: "SA",
    countryName: "Saudi Arabia",
    currency: "SAR",
    currencySymbol: "﷼",
    planProMonthly: 110,
    planProYearly: 1100,
    planEnterpriseMonthly: 550,
    planEnterpriseYearly: 5500,
    discountPercent: 0,
  },
  {
    country: "QA",
    countryName: "Qatar",
    currency: "QAR",
    currencySymbol: "﷼",
    planProMonthly: 110,
    planProYearly: 1100,
    planEnterpriseMonthly: 550,
    planEnterpriseYearly: 5500,
    discountPercent: 0,
  },

  // Europe
  {
    country: "GB",
    countryName: "United Kingdom",
    currency: "GBP",
    currencySymbol: "£",
    planProMonthly: 25,
    planProYearly: 250,
    planEnterpriseMonthly: 125,
    planEnterpriseYearly: 1250,
    discountPercent: 0,
  },
  {
    country: "DE",
    countryName: "Germany",
    currency: "EUR",
    currencySymbol: "€",
    planProMonthly: 29,
    planProYearly: 290,
    planEnterpriseMonthly: 145,
    planEnterpriseYearly: 1450,
    discountPercent: 0,
  },
  {
    country: "FR",
    countryName: "France",
    currency: "EUR",
    currencySymbol: "€",
    planProMonthly: 29,
    planProYearly: 290,
    planEnterpriseMonthly: 145,
    planEnterpriseYearly: 1450,
    discountPercent: 0,
  },
  {
    country: "PL",
    countryName: "Poland",
    currency: "PLN",
    currencySymbol: "zł",
    planProMonthly: 120,
    planProYearly: 1200,
    planEnterpriseMonthly: 600,
    planEnterpriseYearly: 6000,
    discountPercent: 0,
  },
  {
    country: "RO",
    countryName: "Romania",
    currency: "RON",
    currencySymbol: "lei",
    planProMonthly: 130,
    planProYearly: 1300,
    planEnterpriseMonthly: 650,
    planEnterpriseYearly: 6500,
    discountPercent: 0,
  },

  // Americas
  {
    country: "US",
    countryName: "United States",
    currency: "USD",
    currencySymbol: "$",
    planProMonthly: 29,
    planProYearly: 290,
    planEnterpriseMonthly: 149,
    planEnterpriseYearly: 1490,
    discountPercent: 0,
  },
  {
    country: "CA",
    countryName: "Canada",
    currency: "CAD",
    currencySymbol: "C$",
    planProMonthly: 40,
    planProYearly: 400,
    planEnterpriseMonthly: 200,
    planEnterpriseYearly: 2000,
    discountPercent: 0,
  },
  {
    country: "MX",
    countryName: "Mexico",
    currency: "MXN",
    currencySymbol: "$",
    planProMonthly: 500,
    planProYearly: 5000,
    planEnterpriseMonthly: 2500,
    planEnterpriseYearly: 25000,
    discountPercent: 0,
  },
  {
    country: "BR",
    countryName: "Brazil",
    currency: "BRL",
    currencySymbol: "R$",
    planProMonthly: 150,
    planProYearly: 1500,
    planEnterpriseMonthly: 750,
    planEnterpriseYearly: 7500,
    discountPercent: 0,
  },
  {
    country: "AR",
    countryName: "Argentina",
    currency: "ARS",
    currencySymbol: "$",
    planProMonthly: 25000,
    planProYearly: 250000,
    planEnterpriseMonthly: 125000,
    planEnterpriseYearly: 1250000,
    discountPercent: 0,
  },

  // Default (USD)
  {
    country: "XX",
    countryName: "International",
    currency: "USD",
    currencySymbol: "$",
    planProMonthly: 29,
    planProYearly: 290,
    planEnterpriseMonthly: 149,
    planEnterpriseYearly: 1490,
    discountPercent: 0,
  },
];

// Seed regional pricing
const seedRegionalPricing = async () => {
  for (const pricing of DEFAULT_REGIONAL_PRICING) {
    await prisma.regionalPricing.upsert({
      where: { country: pricing.country },
      update: pricing,
      create: pricing,
    });
  }
  console.log("Regional pricing seeded successfully");
};

// Get pricing by country
const getPricingByCountry = async (country) => {
  // Try exact match first
  let pricing = await prisma.regionalPricing.findUnique({
    where: { country },
  });

  // If not found, use default
  if (!pricing) {
    pricing = await prisma.regionalPricing.findUnique({
      where: { country: "XX" },
    });
  }

  return pricing;
};

// Get all regional pricing
const getAllRegionalPricing = async () => {
  return await prisma.regionalPricing.findMany({
    where: { isActive: true },
    orderBy: { countryName: "asc" },
  });
};

// Get localized pricing for a plan
const getLocalizedPricing = async (country, planName = "PRO") => {
  const pricing = await getPricingByCountry(country);

  if (!pricing) {
    return null;
  }

  const result = {
    country: pricing.country,
    countryName: pricing.countryName,
    currency: pricing.currency,
    currencySymbol: pricing.currencySymbol,
    discountPercent: pricing.discountPercent,
  };

  if (planName === "PRO" || planName === "FREE") {
    result.monthly = pricing.planProMonthly;
    result.yearly = pricing.planProYearly;
  } else if (planName === "ENTERPRISE") {
    result.monthly = pricing.planEnterpriseMonthly;
    result.yearly = pricing.planEnterpriseYearly;
  }

  // Apply discount
  if (result.discountPercent > 0) {
    result.monthly = result.monthly * (1 - result.discountPercent / 100);
    result.yearly = result.yearly * (1 - result.discountPercent / 100);
  }

  return result;
};

// Update regional pricing
const updateRegionalPricing = async (country, data) => {
  return await prisma.regionalPricing.update({
    where: { country },
    data,
  });
};

// Convert price to another currency (simple conversion - in production use real exchange rates)
const convertCurrency = async (amount, fromCurrency, toCurrency) => {
  const conversionRates = {
    USD: 1,
    INR: 83,
    BDT: 110,
    PKR: 280,
    NGN: 1550,
    KES: 155,
    ZAR: 18.5,
    EUR: 0.92,
    GBP: 0.79,
    IDR: 15600,
    PHP: 56,
    VND: 24500,
    THB: 35,
    MYR: 4.7,
    SGD: 1.35,
    AED: 3.67,
    SAR: 3.75,
    MXN: 17.2,
    BRL: 5.0,
    CAD: 1.36,
    GHS: 12.3,
    EGP: 30.9,
    PLN: 4.0,
    RON: 4.6,
    QAR: 3.64,
    ARS: 875,
    THB: 35.5,
  };

  const fromRate = conversionRates[fromCurrency] || 1;
  const toRate = conversionRates[toCurrency] || 1;

  return (amount / fromRate) * toRate;
};

module.exports = {
  seedRegionalPricing,
  getPricingByCountry,
  getAllRegionalPricing,
  getLocalizedPricing,
  updateRegionalPricing,
  convertCurrency,
  DEFAULT_REGIONAL_PRICING,
};
