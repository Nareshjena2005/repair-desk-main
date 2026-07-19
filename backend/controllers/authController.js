const crypto = require('crypto');
const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const Technician = require('../models/Technician');
const generateToken = require('../utils/generateToken');
const ApiResponse = require('../utils/apiResponse');
const ApiError = require('../utils/apiError');

const sanitizeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
  avatar: user.avatar,
  address: user.address,
  createdAt: user.createdAt,
});

// @desc    Register a new customer
// @route   POST /api/auth/register
// @access  Public
const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) throw new ApiError(400, 'An account with this email already exists');

  const user = await User.create({ name, email, password, phone, role: 'customer' });
  const token = generateToken(user._id, user.role);

  new ApiResponse(res, 201, 'Registration successful', { user: sanitizeUser(user), token });
});

// @desc    Login user (any role)
// @route   POST /api/auth/login
// @access  Public
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.matchPassword(password))) {
    throw new ApiError(401, 'Invalid email or password');
  }
  if (!user.isActive) {
    throw new ApiError(403, 'This account has been deactivated. Please contact support.');
  }

  const token = generateToken(user._id, user.role);
  new ApiResponse(res, 200, 'Login successful', { user: sanitizeUser(user), token });
});

// @desc    Get current logged-in user
// @route   GET /api/auth/me
// @access  Private
const getMe = asyncHandler(async (req, res) => {
  new ApiResponse(res, 200, 'Current user fetched', { user: sanitizeUser(req.user) });
});

// @desc    Request password reset (returns reset token; in production this is emailed)
// @route   POST /api/auth/forgot-password
// @access  Public
const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email });

  // Always respond the same way to avoid leaking which emails are registered
  if (!user) {
    return new ApiResponse(res, 200, 'If that email is registered, a reset link has been generated');
  }

  const resetToken = user.getResetPasswordToken();
  await user.save({ validateBeforeSave: false });

  const resetUrl = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;

  // NOTE: wire this up to a real email provider (e.g. Nodemailer + SMTP) in production.
  new ApiResponse(res, 200, 'If that email is registered, a reset link has been generated', {
    resetUrl, // exposed here only for demo/dev purposes since no email service is configured
  });
});

// @desc    Reset password using token
// @route   PUT /api/auth/reset-password/:token
// @access  Public
const resetPassword = asyncHandler(async (req, res) => {
  const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');

  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpire: { $gt: Date.now() },
  });

  if (!user) throw new ApiError(400, 'Reset token is invalid or has expired');

  user.password = req.body.password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;
  await user.save();

  const token = generateToken(user._id, user.role);
  new ApiResponse(res, 200, 'Password reset successful', { token });
});

// @desc    Change password while logged in
// @route   PUT /api/auth/change-password
// @access  Private
const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');

  if (!(await user.matchPassword(currentPassword))) {
    throw new ApiError(401, 'Current password is incorrect');
  }

  user.password = newPassword;
  await user.save();

  new ApiResponse(res, 200, 'Password changed successfully');
});

// @desc    Register a technician (admin only, creates User + Technician profile)
// @route   POST /api/auth/register-technician
// @access  Private/Admin
const registerTechnician = asyncHandler(async (req, res) => {
  const { name, email, password, phone, specialization, experienceYears, employeeId, bio } = req.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) throw new ApiError(400, 'An account with this email already exists');

  const user = await User.create({ name, email, password, phone, role: 'technician' });
  const technician = await Technician.create({
    user: user._id,
    specialization,
    experienceYears,
    employeeId,
    bio,
  });

  new ApiResponse(res, 201, 'Technician registered successfully', {
    user: sanitizeUser(user),
    technician,
  });
});

module.exports = {
  register,
  login,
  getMe,
  forgotPassword,
  resetPassword,
  changePassword,
  registerTechnician,
};
