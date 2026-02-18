const {
  getOnboardingStatus,
  updateOnboardingStep,
} = require('../services/onboardingService');

// Get current onboarding status for the authenticated user's organization
const getCurrentOnboardingStatus = async (req, res) => {
  try {
    // Get organization ID from authenticated user
    const organizationId = req.user.organizationId;

    // Validate organization ID exists
    if (!organizationId) {
      return res.status(400).json({ message: 'Organization ID not found for user' });
    }

    // Fetch onboarding status using service
    const result = await getOnboardingStatus(organizationId);

    if (!result.success) {
      return res.status(404).json(result);
    }

    // Return onboarding status
    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch onboarding status', error: error.message });
  }
};

// Move to the next onboarding step
const moveToNextStep = async (req, res) => {
  try {
    // Get organization ID from authenticated user
    const organizationId = req.user.organizationId;

    // Validate organization ID exists
    if (!organizationId) {
      return res.status(400).json({ message: 'Organization ID not found for user' });
    }

    // Define step progression order
    const stepOrder = ['SIGNUP', 'PROFILE_SETUP', 'TEAM_INVITE', 'PLAN_SELECTED', 'COMPLETED'];

    // Get current onboarding status
    const currentStatus = await getOnboardingStatus(organizationId);

    if (!currentStatus.success) {
      return res.status(404).json(currentStatus);
    }

    // Get current step
    const currentStep = currentStatus.data.step;
    const currentStepIndex = stepOrder.indexOf(currentStep);

    // Check if already completed
    if (currentStepIndex === stepOrder.length - 1) {
      return res.status(400).json({
        message: 'Onboarding is already completed',
        currentStep: currentStep,
      });
    }

    // Get next step
    const nextStep = stepOrder[currentStepIndex + 1];

    // Update to next step
    const updateResult = await updateOnboardingStep(organizationId, nextStep);

    if (!updateResult.success) {
      return res.status(400).json(updateResult);
    }

    // Return updated status with progress info
    const updatedStatus = await getOnboardingStatus(organizationId);

    res.status(200).json({
      success: true,
      message: `Progressed to ${nextStep} step`,
      data: updatedStatus.data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Failed to update onboarding step',
      error: error.message,
    });
  }
};

// Manually set onboarding step (admin only - for testing/support)
const setOnboardingStep = async (req, res) => {
  try {
    // Get organization ID from authenticated user
    const organizationId = req.user.organizationId;
    const { step } = req.body;

    // Validate inputs
    if (!organizationId) {
      return res.status(400).json({ message: 'Organization ID not found for user' });
    }

    if (!step) {
      return res.status(400).json({ message: 'Step is required' });
    }

    // Update to specified step
    const result = await updateOnboardingStep(organizationId, step);

    if (!result.success) {
      return res.status(400).json(result);
    }

    // Return updated status
    const updatedStatus = await getOnboardingStatus(organizationId);

    res.status(200).json({
      success: true,
      message: `Onboarding step set to ${step}`,
      data: updatedStatus.data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Failed to set onboarding step',
      error: error.message,
    });
  }
};

module.exports = {
  getCurrentOnboardingStatus,
  moveToNextStep,
  setOnboardingStep,
};
