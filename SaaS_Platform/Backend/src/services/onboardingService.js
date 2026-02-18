const prisma = require('../config/prismaClient');

// Step mapping for converting between string steps and numeric steps
const STEP_MAPPING = {
  'SIGNUP': 1,
  'PROFILE_SETUP': 2,
  'TEAM_INVITE': 3,
  'PLAN_SELECTED': 4,
  'COMPLETED': 5,
};

const NUMERIC_TO_STRING_MAPPING = {
  1: 'SIGNUP',
  2: 'PROFILE_SETUP',
  3: 'TEAM_INVITE',
  4: 'PLAN_SELECTED',
  5: 'COMPLETED',
};

// Convert step response to include both string and numeric representations
const formatOnboardingResponse = (onboardingStatus) => {
  return {
    ...onboardingStatus,
    currentStep: STEP_MAPPING[onboardingStatus.step],
    stepName: onboardingStatus.step,
  };
};

// Initialize onboarding for a new organization
const initializeOnboarding = async (organizationId) => {
  try {
    // Validate input
    if (!organizationId) {
      return { success: false, message: 'Organization ID is required' };
    }

    // Verify organization exists
    const organization = await prisma.organization.findUnique({
      where: { id: organizationId },
    });

    if (!organization) {
      return { success: false, message: 'Organization not found' };
    }

    // Check if onboarding status already exists
    const existingStatus = await prisma.onboardingStatus.findUnique({
      where: { organizationId },
    });

    if (existingStatus) {
      return {
        success: false,
        message: 'Onboarding already initialized for this organization',
        data: formatOnboardingResponse(existingStatus),
      };
    }

    // Create initial onboarding status
    const onboardingStatus = await prisma.onboardingStatus.create({
      data: {
        organizationId,
        step: 'SIGNUP',
        completed: false,
      },
    });

    return {
      success: true,
      message: 'Onboarding initialized successfully',
      data: formatOnboardingResponse(onboardingStatus),
    };
  } catch (error) {
    return {
      success: false,
      message: 'Failed to initialize onboarding',
      error: error.message,
    };
  }
};

// Update onboarding step for an organization
const updateOnboardingStep = async (organizationId, step) => {
  try {
    // Validate inputs
    if (!organizationId) {
      return { success: false, message: 'Organization ID is required' };
    }

    if (!step) {
      return { success: false, message: 'Step is required' };
    }

    // Validate step value
    const validSteps = ['SIGNUP', 'PROFILE_SETUP', 'TEAM_INVITE', 'PLAN_SELECTED', 'COMPLETED'];
    if (!validSteps.includes(step)) {
      return {
        success: false,
        message: `Invalid step. Allowed values: ${validSteps.join(', ')}`,
      };
    }

    // Get current onboarding status
    const currentStatus = await prisma.onboardingStatus.findUnique({
      where: { organizationId },
    });

    if (!currentStatus) {
      return { success: false, message: 'Onboarding status not found for this organization' };
    }

    // Determine if onboarding is completed
    const completed = step === 'COMPLETED';

    // Update onboarding step
    const updatedStatus = await prisma.onboardingStatus.update({
      where: { organizationId },
      data: {
        step,
        completed,
      },
    });

    return {
      success: true,
      message: `Onboarding step updated to ${step}`,
      data: formatOnboardingResponse(updatedStatus),
    };
  } catch (error) {
    return {
      success: false,
      message: 'Failed to update onboarding step',
      error: error.message,
    };
  }
};

// Get current onboarding status for an organization
const getOnboardingStatus = async (organizationId) => {
  try {
    // Validate input
    if (!organizationId) {
      return { success: false, message: 'Organization ID is required' };
    }

    // Verify organization exists
    const organization = await prisma.organization.findUnique({
      where: { id: organizationId },
      select: {
        id: true,
        name: true,
        onboardingStatus: true,
      },
    });

    if (!organization) {
      return { success: false, message: 'Organization not found' };
    }

    // Get onboarding status
    const onboardingStatus = organization.onboardingStatus;

    if (!onboardingStatus) {
      return {
        success: false,
        message: 'Onboarding not initialized for this organization',
        organizationId,
      };
    }

    // Calculate progress percentage
    const stepOrder = ['SIGNUP', 'PROFILE_SETUP', 'TEAM_INVITE', 'PLAN_SELECTED', 'COMPLETED'];
    const currentStepIndex = stepOrder.indexOf(onboardingStatus.step);
    const progressPercentage = Math.round(((currentStepIndex + 1) / stepOrder.length) * 100);

    return {
      success: true,
      message: 'Onboarding status retrieved successfully',
      data: {
        ...formatOnboardingResponse(onboardingStatus),
        organizationName: organization.name,
        progressPercentage,
        remainingSteps: stepOrder.slice(currentStepIndex + 1),
      },
    };
  } catch (error) {
    return {
      success: false,
      message: 'Failed to fetch onboarding status',
      error: error.message,
    };
  }
};

module.exports = {
  initializeOnboarding,
  updateOnboardingStep,
  getOnboardingStatus,
  formatOnboardingResponse,
  STEP_MAPPING,
};
