require('dotenv').config();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const crypto =require("crypto");
const nodemailer=require("nodemailer");
const User = require("../model/employeeUserSchema");
const Employee = require("../model/employeeSchema");
const Tenant = require("../model/tenantSchema");
const notificationSchema = require("../model/notificationSchema");
const { getJwtSecret, invalidateUserAuthCache, isMasterOrCEO } = require("../Middleware/auth");
const { getTenantCached, resolveEffectiveTenantState } = require("../Middleware/tenantGuard");
const { isActiveEmployee } = require("../utils/employeeStatusUtils");
const { toSafeObjectId } = require("../utils/objectIdUtils");
const {
  normalizeLoginUsername,
  checkLoginUsernameAvailability,
  generateUniqueLoginUsername,
} = require("../utils/usernameUtils");
const {
  DEFAULT_TENANT_ID,
  normalizeTenantId,
  buildTenantFilter,
  mergeTenantFilter,
  emitToTenant,
} = require("../utils/tenantContext");


// Register a new user
const register = async (req, res, next) => {
    const { employeeName, loginUsername, employeeEmail, password, role, mustChangePassword } = req.body;
    
    if (!employeeName || !password || !role) {
      return res.status(400).json({ message: 'Name, password, and role are required' });
    }
    const allowedRoles = ['User', 'Admin', 'CEO', 'Staff', 'Manager', 'Technician'];
    if (!allowedRoles.includes(role)) {
      return res.status(400).json({ message: 'Invalid role specified' });
    }
    if (String(role).trim().toUpperCase() === 'CEO' && !isMasterOrCEO(req.user)) {
      return res.status(403).json({ message: 'Forbidden: Only CEO can create a CEO account' });
    }

    const activeTenantId = normalizeTenantId(req.tenantId || req.user?.tenantId || DEFAULT_TENANT_ID);
    const tenantScope = buildTenantFilter(activeTenantId);

    // Rule 226 (SaaS Phase 1D): Enforce per-tenant maxActiveUsers seat limit
    const activeTenant = await getTenantCached(activeTenantId);
    const maxSeats = Number(activeTenant?.maxActiveUsers || 0);
    if (maxSeats > 0 && !req.user?.isSuperAdmin) {
      const currentUsers = await User.countDocuments(tenantScope).setOptions({ bypassTenant: true });
      if (currentUsers >= maxSeats) {
        return res.status(403).json({
          code: 'USER_LIMIT_REACHED',
          maxActiveUsers: maxSeats,
          currentUsers,
          message: `User limit reached (${currentUsers}/${maxSeats}). Upgrade your subscription plan to add more active users.`,
        });
      }
    }

    // Rule 203: Block user account creation for inactive (RESIGN / FIRED / SUSPENDED) employees
    const safeEmpPattern = String(employeeName).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const matchedEmployee = await Employee.findOne(
      mergeTenantFilter({ employeeName: { $regex: new RegExp('^' + safeEmpPattern + '$', 'i') } }, tenantScope)
    ).setOptions({ bypassTenant: true }).lean();
    if (matchedEmployee && !isActiveEmployee(matchedEmployee)) {
      return res.status(400).json({
        message: `Cannot create user account for inactive employee (${matchedEmployee.status || 'INACTIVE'}). Only EMPLOYED employees can be assigned a user account.`
      });
    }

    const existingUser = await User.findOne(
      mergeTenantFilter({ employeeName }, tenantScope)
    ).setOptions({ bypassTenant: true });
    
    let existingUserEmail = null;
    if (employeeEmail && employeeEmail.trim() !== '') {
      existingUserEmail = await User.findOne(
        mergeTenantFilter({ employeeEmail }, tenantScope)
      ).setOptions({ bypassTenant: true });
    }

    if (existingUser || existingUserEmail) {
      return res.status(400).json({ message: 'User or Email already exists' });
    }

    // Rule 232: Globally unique loginUsername across ALL tenants
    let finalLoginUsername = '';
    if (loginUsername && String(loginUsername).trim()) {
      const avail = await checkLoginUsernameAvailability(User, loginUsername);
      if (!avail.available) {
        return res.status(409).json({
          code: 'LOGIN_USERNAME_TAKEN',
          message: avail.message || 'Login username is already taken — choose another.',
        });
      }
      finalLoginUsername = avail.normalized;
    } else {
      finalLoginUsername = await generateUniqueLoginUsername({
        UserModel: User,
        employeeName,
        tenantId: activeTenantId,
      });
    }

    try {
      const hashedPassword = await bcrypt.hash(password, 10);
      // Generate a fallback email if not provided to satisfy the DB schema
      const userEmailToSave = (employeeEmail && employeeEmail.trim() !== '') 
          ? employeeEmail 
          : `${employeeName.replace(/\s+/g, '').toLowerCase()}@${activeTenantId}.local`;
          
      const user = new User({
        tenantId: activeTenantId,
        employeeName,
        loginUsername: finalLoginUsername,
        employeeEmail: userEmailToSave,
        password: hashedPassword,
        role,
        mustChangePassword: Boolean(mustChangePassword),
        employeeRecordId: matchedEmployee ? String(matchedEmployee._id) : '',
      });
      await user.save();
      res.json({ message: 'Registration successful', loginUsername: finalLoginUsername });
    } catch (error) {
      next(error);
    }
  };
  
  // Login with an existing user (Rule 232: globally unique loginUsername or email — no Company Code required)
  const login = async (req, res, next) => {
    const { employeeName, password, companyCode } = req.body;
    try {
      const cleanInput = (employeeName || '').trim();
      const cleanLower = cleanInput.toLowerCase();
      const cleanCode = (companyCode || '').trim().toLowerCase();
      if (!cleanInput || !password) {
        return res.status(400).json({ message: 'Username and password are required' });
      }

      // Optional legacy companyCode filter (only applied if explicitly supplied)
      let explicitTenantFilter = null;
      let explicitTenantId = null;
      if (cleanCode) {
        const matchedTenant = await Tenant.findOne({
          $or: [{ tenantId: cleanCode }, { slug: cleanCode }],
        }).lean();
        if (!matchedTenant && cleanCode !== DEFAULT_TENANT_ID) {
          return res.status(404).json({ message: 'Company code not found' });
        }
        explicitTenantId = matchedTenant ? matchedTenant.tenantId : DEFAULT_TENANT_ID;
        explicitTenantFilter = buildTenantFilter(explicitTenantId);
      }

      let user = null;

      // 1. Primary lookup: globally unique loginUsername (no Company Code needed)
      const normLogin = normalizeLoginUsername(cleanInput);
      if (normLogin && !cleanInput.includes('@')) {
        const loginQuery = explicitTenantFilter
          ? mergeTenantFilter({ loginUsername: normLogin }, explicitTenantFilter)
          : { loginUsername: normLogin };
        user = await User.findOne(loginQuery).setOptions({ bypassTenant: true });
      }

      // 2. Email lookup across all tenants (or scoped if companyCode provided)
      if (!user && cleanInput.includes('@')) {
        const emailQuery = explicitTenantFilter
          ? mergeTenantFilter({ employeeEmail: cleanLower }, explicitTenantFilter)
          : { employeeEmail: cleanLower };
        const emailMatches = await User.find(emailQuery).setOptions({ bypassTenant: true }).limit(2);
        if (emailMatches.length === 1) {
          user = emailMatches[0];
        } else if (emailMatches.length > 1) {
          return res.status(409).json({
            code: 'AMBIGUOUS_LOGIN_EMAIL',
            message: 'Multiple accounts share this email across companies. Please sign in with your unique Login Username.',
          });
        }
      }

      // 3. Legacy fallback: case-insensitive employeeName (scoped to companyCode, else global-gate-sarl first, else unique global match)
      if (!user) {
        const safePattern = cleanInput.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const nameRegex = { $regex: new RegExp('^' + safePattern + '$', 'i') };
        if (explicitTenantFilter) {
          user = await User.findOne(
            mergeTenantFilter({ employeeName: nameRegex }, explicitTenantFilter)
          ).setOptions({ bypassTenant: true });
        } else {
          // Check primary tenant first so existing Global Gate SARL logins never break
          user = await User.findOne(
            mergeTenantFilter({ employeeName: nameRegex }, buildTenantFilter(DEFAULT_TENANT_ID))
          ).setOptions({ bypassTenant: true });
          if (!user) {
            const globalMatches = await User.find({ employeeName: nameRegex })
              .setOptions({ bypassTenant: true })
              .limit(2);
            if (globalMatches.length === 1) {
              user = globalMatches[0];
            } else if (globalMatches.length > 1) {
              return res.status(409).json({
                code: 'AMBIGUOUS_USERNAME',
                message: 'Multiple accounts share this display name. Please sign in with your unique Login Username.',
              });
            }
          }
        }
      }

      // If no user is found with the provided identifier, return a 404 error
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      // Email OTP verification gate (Rule 241: include email/loginUsername/companyCode for direct redirect to OTP screen)
      if (user.emailVerified === false) {
        return res.status(403).json({
          code: 'EMAIL_NOT_VERIFIED',
          email: user.employeeEmail || '',
          loginUsername: user.loginUsername || user.employeeName || '',
          companyCode: user.tenantId || '',
          message: 'Please verify your email address before logging in.',
        });
      }

      // Compare the provided password with the hashed password stored in the database
      const passwordMatch = await bcrypt.compare(password, user.password);
      if (!passwordMatch) {   
        return res.status(401).json({ message: 'Incorrect password' });
      }

      const userTenantId = normalizeTenantId(user.tenantId || explicitTenantId || DEFAULT_TENANT_ID);
      const tenant = await getTenantCached(userTenantId);
      const tenantState = resolveEffectiveTenantState(tenant, new Date());

      // Immediately block suspended, archived, or unverified tenants on login (unless Platform Super Admin)
      if (!user.isSuperAdmin) {
        if (tenantState.effectiveStatus === 'pending_verification') {
          return res.status(403).json({
            code: tenantState.code,
            email: user.employeeEmail || tenant?.contactEmail || '',
            loginUsername: user.loginUsername || user.employeeName || '',
            companyCode: userTenantId,
            message: tenantState.message,
          });
        }
        if (tenantState.effectiveStatus === 'suspended' || tenantState.effectiveStatus === 'archived') {
          return res.status(403).json({ code: tenantState.code, message: tenantState.message });
        }
      }

      const token = jwt.sign(
        {
          userId: user._id,
          employeeName: user.employeeName,
          loginUsername: user.loginUsername || '',
          role: user.role,
          tenantId: userTenantId,
          isSuperAdmin: Boolean(user.isSuperAdmin),
          superAdminRole: user.superAdminRole || (user.isSuperAdmin ? 'owner' : 'none'),
          subscriptionStatus: tenantState.effectiveStatus,
          mustChangePassword: Boolean(user.mustChangePassword),
        },
        getJwtSecret(),
        {
          expiresIn: process.env.JWT_EXPIRES_IN || '7d'
        }
      );

      // Automatically record Login Notification in database and emit real-time event (deduplicated within 15s)
      try {
        const recentWindow = new Date(Date.now() - 15000);
        const existingRecent = await notificationSchema.findOne(
          mergeTenantFilter({
            idInfo: String(user._id),
            person: `${user.employeeName} Logged In`,
            dateNotification: { $gte: recentWindow }
          }, buildTenantFilter(userTenantId))
        ).setOptions({ bypassTenant: true }).lean();

        if (!existingRecent) {
          const loginNotification = new notificationSchema({
            tenantId: userTenantId,
            idInfo: String(user._id),
            person: `${user.employeeName} Logged In`,
            reason: `User ${user.employeeName} (${user.role || 'Staff'}) successfully logged into the system`,
            dateNotification: new Date(),
            branchId: req.body.branchId || 'HQ'
          });
          await loginNotification.save();
          if (req.io) {
            emitToTenant(req.io, userTenantId, 'newNotification', loginNotification);
          }
        }
      } catch (notifErr) {
        console.error("Error saving login notification:", notifErr);
      }

      res.json({
        token,
        tenantId: userTenantId,
        subscriptionStatus: tenantState.effectiveStatus,
        mustChangePassword: Boolean(user.mustChangePassword),
      });
    } catch (error) {
      // If an error occurs during the login process, pass the error to the error-handling middleware
      next(error);
    }
  };
  // Request for password
  const requestPasswordReset = async (req, res, next) => {
    try {
      const { employeeEmail } = req.body;
      const user = await User.findOne({ employeeEmail });
  
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      // Generate reset code and set expiration
      const gmailUser = process.env.GMAIL_USER;
      const gmailPass = process.env.GMAIL_APP_PASSWORD;
      if (!gmailUser || !gmailPass) {
        return res.status(503).json({ message: 'Password reset email service is not configured' });
      }
      const verificationCode = String(crypto.randomInt(100000, 999999));
      const codeExpiration = Date.now() + 3600000;
      user.verificationCode = verificationCode;
      user.codeExpiration = codeExpiration; // code expiration in 1 hour
      await user.save();
      // Send password reset email
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: gmailUser,
          pass: gmailPass
        }
      });
      const mailOptions = {
        from: gmailUser,
        to: user.employeeEmail,
        subject: 'Password Reset',
        html: `<p>You requested a password reset from global gate app. here is 
        your verification code to reset your password.<h1> ${verificationCode}</h1></p>`
      };
      await transporter.sendMail(mailOptions);
      res.status(200).json({ message: 'Password reset email sent' });
    } catch (error) {
      next(error);
    }
  }; 
  const resetPassword = async (req, res, next) => {
    try {
      const { oldPassword, newPassword, targetUserId, employeeEmail } = req.body;
      const callerId = req.user && req.user._id;
      if (!callerId) {
        return res.status(401).json({ message: 'Authentication required' });
      }
      const callerIsCEO = req.user.employeeName === 'GG' || String(req.user.role || '').toUpperCase() === 'CEO';
      let targetUser = null;
      if (targetUserId && String(targetUserId) !== String(callerId)) {
        if (!callerIsCEO) {
          return res.status(403).json({ message: 'Forbidden: only CEO/GG can reset another user password.' });
        }
        targetUser = await User.findById(targetUserId);
      } else if (employeeEmail && String(employeeEmail).trim().toLowerCase() !== String(req.user.employeeEmail || '').trim().toLowerCase()) {
        if (!callerIsCEO) {
          return res.status(403).json({ message: 'Forbidden: only CEO/GG can reset another user password.' });
        }
        targetUser = await User.findOne({ employeeEmail: String(employeeEmail).trim() });
      } else {
        targetUser = await User.findById(callerId);
      }

      if (!targetUser) {
        return res.status(404).json({ message: 'User not found' });
      }
      const isSelfReset = String(targetUser._id) === String(callerId);
      if (isSelfReset || oldPassword) {
        const passwordMatch = await bcrypt.compare(String(oldPassword || ''), targetUser.password);
        if (!passwordMatch && !callerIsCEO) {
          return res.status(401).json({ message: 'Invalid Password' });
        }
        if (isSelfReset && !passwordMatch) {
          return res.status(401).json({ message: 'Invalid Password' });
        }
      }
      const hashedPassword = await bcrypt.hash(String(newPassword), 10);
      targetUser.password = hashedPassword;
      targetUser.mustChangePassword = false;
      await targetUser.save();
      invalidateUserAuthCache(targetUser._id);
      res.status(200).json({ message: 'Password Changed successfully' });
    } catch (error) {
      next(error);
    }
  };

  // Rule 232: Live global username availability check across ALL tenants
  const checkUsernameAvailability = async (req, res, next) => {
    try {
      const rawUsername = String(req.query?.username || '').trim();
      const excludeUserId = toSafeObjectId(req.query?.excludeUserId);
      const result = await checkLoginUsernameAvailability(User, rawUsername, excludeUserId);
      return res.json(result);
    } catch (error) {
      return next(error);
    }
  };

  // Rule 232: Auto-generate a short globally unique loginUsername for an employee
  const suggestUsername = async (req, res, next) => {
    try {
      const employeeName = String(req.query?.employeeName || '').trim();
      const excludeUserId = toSafeObjectId(req.query?.excludeUserId);
      const activeTenantId = normalizeTenantId(req.tenantId || req.user?.tenantId || DEFAULT_TENANT_ID);
      const suggested = await generateUniqueLoginUsername({
        UserModel: User,
        employeeName,
        tenantId: activeTenantId,
        excludeUserId,
      });
      return res.json({ suggested, available: true });
    } catch (error) {
      return next(error);
    }
  };

  // Rule 232: Forced password change on 1st login (clears mustChangePassword)
  const completeFirstLoginPasswordChange = async (req, res, next) => {
    try {
      const callerId = req.user && req.user._id;
      if (!callerId) {
        return res.status(401).json({ message: 'Authentication required' });
      }
      const { newPassword } = req.body || {};
      if (!newPassword || String(newPassword).length < 6) {
        return res.status(400).json({ message: 'New password must be at least 6 characters long.' });
      }
      const targetUser = await User.findById(callerId).setOptions({ bypassTenant: true });
      if (!targetUser) {
        return res.status(404).json({ message: 'User not found' });
      }
      targetUser.password = await bcrypt.hash(String(newPassword), 10);
      targetUser.mustChangePassword = false;
      await targetUser.save();
      invalidateUserAuthCache(targetUser._id);
      return res.json({ success: true, message: 'Password updated successfully.' });
    } catch (error) {
      return next(error);
    }
  };

  const logout = async (req, res, next) => {
    try {
      const name = (req.user?.employeeName || '').trim() || 'User';
      const userRole = (req.user?.role || '').trim() || 'Staff';
      const userId = req.user?._id ? String(req.user._id) : '';
      const bId = req.user?.branchId || req.body?.branchId || 'HQ';
      const userTenantId = normalizeTenantId(req.user?.tenantId || req.tenantId || DEFAULT_TENANT_ID);

      const logoutNotification = new notificationSchema({
        tenantId: userTenantId,
        idInfo: userId,
        person: `${name} Logged Out`,
        reason: `User ${name} (${userRole}) logged out of the system`,
        dateNotification: new Date(),
        branchId: bId
      });
      await logoutNotification.save();
      if (req.io) {
        emitToTenant(req.io, userTenantId, 'newNotification', logoutNotification);
      }
      res.status(200).json({ message: 'Logout recorded successfully' });
    } catch (error) {
      console.error('Error logging logout notification:', error);
      res.status(500).json({ message: 'Error recording logout' });
    }
  };

  module.exports = {
    register,
    login,
    logout,
    requestPasswordReset,
    resetPassword,
    checkUsernameAvailability,
    suggestUsername,
    completeFirstLoginPasswordChange
  };
