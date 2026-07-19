const asyncHandler = require('express-async-handler');
const Technician = require('../models/Technician');
const User = require('../models/User');
const RepairRequest = require('../models/RepairRequest');
const ApiResponse = require('../utils/apiResponse');
const ApiError = require('../utils/apiError');
const { buildPagination } = require('../utils/paginate');

// @desc    List technicians (search, filter, sort, paginate)
// @route   GET /api/technicians
// @access  Private/Admin
const getTechnicians = asyncHandler(async (req, res) => {
  const { page, limit, skip, sort } = buildPagination(req.query);

  const matchStage = {};
  if (req.query.specialization) matchStage.specialization = req.query.specialization;
  if (req.query.isAvailable !== undefined) matchStage.isAvailable = req.query.isAvailable === 'true';

  let technicians = await Technician.find(matchStage).populate('user', 'name email phone avatar isActive');

  if (req.query.search) {
    const re = new RegExp(req.query.search, 'i');
    technicians = technicians.filter((t) => t.user && (re.test(t.user.name) || re.test(t.user.email)));
  }

  const total = technicians.length;
  technicians = technicians.slice(skip, skip + limit);

  new ApiResponse(res, 200, 'Technicians fetched', technicians, {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  });
});

// @desc    Get single technician profile
// @route   GET /api/technicians/:id
// @access  Private
const getTechnicianById = asyncHandler(async (req, res) => {
  const technician = await Technician.findById(req.params.id).populate('user', 'name email phone avatar');
  if (!technician) throw new ApiError(404, 'Technician not found');
  new ApiResponse(res, 200, 'Technician fetched', { technician });
});

// @desc    Update technician profile
// @route   PUT /api/technicians/:id
// @access  Private/Admin
const updateTechnician = asyncHandler(async (req, res) => {
  const technician = await Technician.findById(req.params.id);
  if (!technician) throw new ApiError(404, 'Technician not found');

  const { specialization, experienceYears, isAvailable, bio, employeeId } = req.body;
  if (specialization !== undefined) technician.specialization = specialization;
  if (experienceYears !== undefined) technician.experienceYears = experienceYears;
  if (isAvailable !== undefined) technician.isAvailable = isAvailable;
  if (bio !== undefined) technician.bio = bio;
  if (employeeId !== undefined) technician.employeeId = employeeId;

  await technician.save();
  new ApiResponse(res, 200, 'Technician updated successfully', { technician });
});

// @desc    Delete technician (and deactivate linked user account)
// @route   DELETE /api/technicians/:id
// @access  Private/Admin
const deleteTechnician = asyncHandler(async (req, res) => {
  const technician = await Technician.findById(req.params.id);
  if (!technician) throw new ApiError(404, 'Technician not found');

  await User.findByIdAndUpdate(technician.user, { isActive: false });
  await technician.deleteOne();

  new ApiResponse(res, 200, 'Technician removed successfully');
});

// @desc    Get repairs assigned to the logged-in technician
// @route   GET /api/technicians/my-repairs
// @access  Private/Technician
const getMyAssignedRepairs = asyncHandler(async (req, res) => {
  const technician = await Technician.findOne({ user: req.user._id });
  if (!technician) throw new ApiError(404, 'Technician profile not found for this account');

  const { page, limit, skip, sort } = buildPagination(req.query);
  const filter = { assignedTechnician: technician._id };
  if (req.query.status) filter.status = req.query.status;

  const [repairs, total] = await Promise.all([
    RepairRequest.find(filter).sort(sort).skip(skip).limit(limit),
    RepairRequest.countDocuments(filter),
  ]);

  new ApiResponse(res, 200, 'Assigned repairs fetched', repairs, {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  });
});

module.exports = {
  getTechnicians,
  getTechnicianById,
  updateTechnician,
  deleteTechnician,
  getMyAssignedRepairs,
};
