const express = require('express');
const Joi = require('joi');
const authController = require('../controllers/authController');
const { requireAuth } = require('../middleware/security/authMiddleware');
const { authLimiter } = require('../middleware/security/rateLimiter');
const validateRequest = require('../middleware/security/validateRequest');

const router = express.Router();

const signupSchema = Joi.object({
  name: Joi.string().min(2).max(80).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).max(100).required(),
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

router.post('/signup', authLimiter, validateRequest(signupSchema), authController.signup);
router.post('/login', authLimiter, validateRequest(loginSchema), authController.login);
router.post('/logout', requireAuth, authController.logout);
router.post('/refresh', authController.refresh);
router.get('/me', requireAuth, authController.me);

module.exports = router;
