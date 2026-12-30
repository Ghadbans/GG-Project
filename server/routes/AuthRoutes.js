const express = require('express');
const {
  register,
  login,
  logout,
  requestPasswordReset,
  resetPassword,
  checkUsernameAvailability,
  suggestUsername,
  completeFirstLoginPasswordChange
} = require('../Controller/auth');
const { authenticate, requireCEOOrAdmin } = require('../Middleware/auth');
const { loginLimiter, passwordResetLimiter } = require('../Middleware/rateLimiter');
const {
  validateLogin,
  validateRegister,
  validateRequestPasswordReset,
  validateResetPassword,
  validateFirstLoginPassword,
  validateLogout
} = require('../Middleware/authValidation');

const Router = express.Router();

Router.post('/register', authenticate, requireCEOOrAdmin, validateRegister, register);
Router.get('/check-username', authenticate, requireCEOOrAdmin, checkUsernameAvailability);
Router.get('/suggest-username', authenticate, requireCEOOrAdmin, suggestUsername);
Router.post('/login', loginLimiter, validateLogin, login);
Router.post('/logout', authenticate, validateLogout, logout);
Router.post('/first-login-password', authenticate, passwordResetLimiter, validateFirstLoginPassword, completeFirstLoginPasswordChange);
Router.post('/requestpasswordreset', passwordResetLimiter, validateRequestPasswordReset, requestPasswordReset);
Router.post('/passwordreset', authenticate, passwordResetLimiter, validateResetPassword, resetPassword);

module.exports = Router;
