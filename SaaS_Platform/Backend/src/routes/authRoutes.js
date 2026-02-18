const express = require('express');
const authController = require('../controllers/authController');
const validateRequest = require('../middlewares/validateRequest');
const { registerSchema, loginSchema } = require('../validators/authValidator');

const router = express.Router();

// Authentication routes with validation
router.post('/register', validateRequest(registerSchema), authController.register);
router.post('/login', validateRequest(loginSchema), authController.login);

// Refresh token endpoint - get new access token using refresh token
router.post('/refresh', authController.refreshAccessToken);

module.exports = router;