const express = require('express');
const { register, login, logout, requestPasswordReset, resetPassword } = require('../Controller/auth');
const { authenticate, requireCEOOrAdmin } = require('../Middleware/auth');
const { loginLimiter, passwordResetLimiter } = require('../Middleware/rateLimiter');
const {
  validateLogin,
  validateRegister,
  validateRequestPasswordReset,
  validateResetPassword,
  validateLogout
} = require('../Middleware/authValidation');

const Router = express.Router();

Router.post('/register', authenticate, requireCEOOrAdmin, validateRegister, register);
Router.post('/login', loginLimiter, validateLogin, login);
Router.post('/logout', authenticate, validateLogout, logout);
Router.post('/requestpasswordreset', passwordResetLimiter, validateRequestPasswordReset, requestPasswordReset);
Router.post('/passwordreset', authenticate, passwordResetLimiter, validateResetPassword, resetPassword);

module.exports = Router;
