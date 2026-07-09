const authService = require('../services/authService');
const { ok, created } = require('../utils/responseHandler');

class AuthController {
  async signup(req, res, next) {
    try {
      const { name, email, password } = req.body;
      const result = await authService.signup({ name, email, password });
      return created(res, result, 'Account created successfully');
    } catch (err) { return next(err); }
  }

  async login(req, res, next) {
    try {
      const { email, password } = req.body;
      const result = await authService.login({ email, password });
      return ok(res, result, 'Logged in successfully');
    } catch (err) { return next(err); }
  }

  async logout(req, res, next) {
    try {
      await authService.logout(req.accessToken);
      return ok(res, null, 'Logged out successfully');
    } catch (err) { return next(err); }
  }

  async refresh(req, res, next) {
    try {
      const { refreshToken } = req.body;
      const result = await authService.refreshSession(refreshToken);
      return ok(res, result, 'Session refreshed');
    } catch (err) { return next(err); }
  }

  async me(req, res, next) {
    try {
      const profile = await authService.getCurrentUser(req.db, req.user.id);
      return ok(res, profile, 'Current user fetched');
    } catch (err) { return next(err); }
  }
}

module.exports = new AuthController();
