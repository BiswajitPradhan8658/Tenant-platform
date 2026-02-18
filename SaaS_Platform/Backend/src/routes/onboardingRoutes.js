const express = require('express');
const authMiddleware = require('../middlewares/authMiddleware');
const { requireRole } = require('../middlewares/roleMiddleware');
const {
  getCurrentOnboardingStatus,
  moveToNextStep,
  setOnboardingStep,
} = require('../controllers/onboardingController');

const router = express.Router();

// Get current onboarding status (requires authentication)
router.get('/status', authMiddleware, getCurrentOnboardingStatus);

// Move to next step (requires authentication)
// Prevents skipping steps by enforcing sequential progression
router.post('/next-step', authMiddleware, moveToNextStep);

// Manually set onboarding step (admin only - for testing/support)
router.post('/set-step', authMiddleware, requireRole('ADMIN'), setOnboardingStep);

module.exports = router;
