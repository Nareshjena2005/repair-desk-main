const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const ApiResponse = require('../utils/apiResponse');
const ApiError = require('../utils/apiError');
const { buildPagination } = require('../utils/paginate');

// @desc    Update own profile
// @route   PUT /api/users/profile
// @access  Private
const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone, address, avatar } = req.body;

  const user = await User.findById(req.user._id);
  if (!user) throw new ApiError(404, 'User not found');

  if (name !== undefined) user.name = name;
  if (phone !== undefined) user.phone = phone;
  if (address !== undefined) user.address = address;
  if (avatar !== undefined) user.avatar = avatar;

  await user.save();
  new ApiResponse(res, 200, 'Profile updated successfully', { user });
});

// @desc    List customers (search, filter, sort, paginate)
// @route   GET /api/users/customers
// @access  Private/Admin
const getCustomers = asyncHandler(async (req, res) => {
  const { page, limit, skip, sort } = buildPagination(req.query);
  const filter = { role: 'customer' };

  if (req.query.search) {
    filter.$or = [
      { name: { $regex: req.query.search, $options: 'i' } },
      { email: { $regex: req.query.search, $options: 'i' } },
    ];
  }
  if (req.query.isActive !== undefined) {
    filter.isActive = req.query.isActive === 'true';
  }

  const [customers, total] = await Promise.all([
    User.find(filter).sort(sort).skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);

  new ApiResponse(res, 200, 'Customers fetched', customers, {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  });
});

// @desc    Get single user by id
// @route   GET /api/users/:id
// @access  Private/Admin
const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');
  new ApiResponse(res, 200, 'User fetched', { user });
});

// @desc    Toggle a user's active status (activate/deactivate)
// @route   PUT /api/users/:id/status
// @access  Private/Admin
const toggleUserStatus = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');

  user.isActive = !user.isActive;
  await user.save();

  new ApiResponse(res, 200, `User ${user.isActive ? 'activated' : 'deactivated'} successfully`, { user });
});

// @desc    Delete a user
// @route   DELETE /api/users/:id
// @access  Private/Admin
const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');
  await user.deleteOne();
  new ApiResponse(res, 200, 'User deleted successfully');
});

module.exports = {
  updateProfile,
  getCustomers,
  getUserById,
  toggleUserStatus,
  deleteUser,
};
