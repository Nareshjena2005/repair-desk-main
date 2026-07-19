const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const Technician = require('../models/Technician');
const RepairRequest = require('../models/RepairRequest');
const Invoice = require('../models/Invoice');
const ApiResponse = require('../utils/apiResponse');
const ApiError = require('../utils/apiError');

// @desc    Admin dashboard statistics
// @route   GET /api/dashboard/admin
// @access  Private/Admin
const getAdminStats = asyncHandler(async (req, res) => {
  const [totalCustomers, totalTechnicians, totalRepairs, statusDistribution, recentRepairs, recentCustomers, revenueAgg] =
    await Promise.all([
      User.countDocuments({ role: 'customer' }),
      Technician.countDocuments(),
      RepairRequest.countDocuments(),
      RepairRequest.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      RepairRequest.find().sort('-createdAt').limit(5).populate('customer', 'name'),
      User.find({ role: 'customer' }).sort('-createdAt').limit(5),
      Invoice.aggregate([
        { $match: { status: 'Paid' } },
        { $group: { _id: null, total: { $sum: '$grandTotal' } } },
      ]),
    ]);

  // Monthly revenue for the last 6 months (for chart)
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
  sixMonthsAgo.setDate(1);

  const monthlyRevenue = await Invoice.aggregate([
    { $match: { status: 'Paid', createdAt: { $gte: sixMonthsAgo } } },
    {
      $group: {
        _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
        total: { $sum: '$grandTotal' },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
  ]);

  new ApiResponse(res, 200, 'Admin dashboard stats fetched', {
    totalCustomers,
    totalTechnicians,
    totalRepairs,
    totalRevenue: revenueAgg[0]?.total || 0,
    statusDistribution,
    recentRepairs,
    recentCustomers,
    monthlyRevenue,
  });
});

// @desc    Customer dashboard statistics
// @route   GET /api/dashboard/customer
// @access  Private/Customer
const getCustomerStats = asyncHandler(async (req, res) => {
  const customerId = req.user._id;
  const activeStatuses = ['Submitted', 'Accepted', 'Assigned', 'Diagnosing', 'Repairing', 'Quality Check'];

  const [total, active, completed, recent] = await Promise.all([
    RepairRequest.countDocuments({ customer: customerId }),
    RepairRequest.countDocuments({ customer: customerId, status: { $in: activeStatuses } }),
    RepairRequest.countDocuments({ customer: customerId, status: { $in: ['Completed', 'Delivered'] } }),
    RepairRequest.find({ customer: customerId }).sort('-createdAt').limit(5),
  ]);

  new ApiResponse(res, 200, 'Customer dashboard stats fetched', {
    totalRepairs: total,
    activeRepairs: active,
    completedRepairs: completed,
    recentRequests: recent,
  });
});

// @desc    Technician dashboard statistics
// @route   GET /api/dashboard/technician
// @access  Private/Technician
const getTechnicianStats = asyncHandler(async (req, res) => {
  const technician = await Technician.findOne({ user: req.user._id });
  if (!technician) throw new ApiError(404, 'Technician profile not found for this account');

  const activeStatuses = ['Assigned', 'Diagnosing', 'Repairing', 'Quality Check'];
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const [assigned, pending, completed, todaysTasks] = await Promise.all([
    RepairRequest.countDocuments({ assignedTechnician: technician._id }),
    RepairRequest.countDocuments({ assignedTechnician: technician._id, status: { $in: activeStatuses } }),
    RepairRequest.countDocuments({ assignedTechnician: technician._id, status: { $in: ['Completed', 'Delivered'] } }),
    RepairRequest.find({
      assignedTechnician: technician._id,
      status: { $in: activeStatuses },
      updatedAt: { $gte: startOfToday },
    }),
  ]);

  new ApiResponse(res, 200, 'Technician dashboard stats fetched', {
    assignedRepairs: assigned,
    pendingRepairs: pending,
    completedRepairs: completed,
    todaysTasks,
  });
});

module.exports = { getAdminStats, getCustomerStats, getTechnicianStats };
