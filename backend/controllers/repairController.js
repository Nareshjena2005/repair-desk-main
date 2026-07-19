const asyncHandler = require('express-async-handler');
const RepairRequest = require('../models/RepairRequest');
const Technician = require('../models/Technician');
const ApiResponse = require('../utils/apiResponse');
const ApiError = require('../utils/apiError');
const { buildPagination } = require('../utils/paginate');

// @desc    Create a new repair request (customer)
// @route   POST /api/repairs
// @access  Private/Customer
const createRepairRequest = asyncHandler(async (req, res) => {
  const { deviceType, brand, model, issueDescription, priority } = req.body;

  const images = (req.files || []).map((file) => ({
    url: `/uploads/${file.filename}`,
    publicId: file.filename,
  }));

  const repair = await RepairRequest.create({
    customer: req.user._id,
    customerName: req.user.name,
    email: req.user.email,
    phone: req.body.phone || req.user.phone,
    deviceType,
    brand,
    model,
    issueDescription,
    images,
    priority: priority || 'Medium',
  });

  new ApiResponse(res, 201, 'Repair request submitted successfully', { repair });
});

// @desc    Get repairs for the logged-in customer
// @route   GET /api/repairs/my-requests
// @access  Private/Customer
const getMyRepairRequests = asyncHandler(async (req, res) => {
  const { page, limit, skip, sort } = buildPagination(req.query);
  const filter = { customer: req.user._id };
  if (req.query.status) filter.status = req.query.status;

  const [repairs, total] = await Promise.all([
    RepairRequest.find(filter)
      .populate({ path: 'assignedTechnician', populate: { path: 'user', select: 'name email phone' } })
      .sort(sort)
      .skip(skip)
      .limit(limit),
    RepairRequest.countDocuments(filter),
  ]);

  new ApiResponse(res, 200, 'Repair requests fetched', repairs, {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  });
});

// @desc    List all repair requests (admin) with search/filter/sort/pagination
// @route   GET /api/repairs
// @access  Private/Admin
const getAllRepairRequests = asyncHandler(async (req, res) => {
  const { page, limit, skip, sort } = buildPagination(req.query);
  const filter = {};

  if (req.query.status) filter.status = req.query.status;
  if (req.query.priority) filter.priority = req.query.priority;
  if (req.query.deviceType) filter.deviceType = req.query.deviceType;
  if (req.query.search) {
    filter.$or = [
      { ticketNumber: { $regex: req.query.search, $options: 'i' } },
      { customerName: { $regex: req.query.search, $options: 'i' } },
      { brand: { $regex: req.query.search, $options: 'i' } },
      { model: { $regex: req.query.search, $options: 'i' } },
      { email: { $regex: req.query.search, $options: 'i' } },
    ];
  }

  const [repairs, total] = await Promise.all([
    RepairRequest.find(filter)
      .populate({ path: 'assignedTechnician', populate: { path: 'user', select: 'name email phone' } })
      .sort(sort)
      .skip(skip)
      .limit(limit),
    RepairRequest.countDocuments(filter),
  ]);

  new ApiResponse(res, 200, 'Repair requests fetched', repairs, {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  });
});

// @desc    Get a single repair request by id
// @route   GET /api/repairs/:id
// @access  Private (customer who owns it, assigned technician, or admin)
const getRepairRequestById = asyncHandler(async (req, res) => {
  const repair = await RepairRequest.findById(req.params.id)
    .populate({ path: 'assignedTechnician', populate: { path: 'user', select: 'name email phone' } })
    .populate('customer', 'name email phone')
    .populate('statusHistory.changedBy', 'name role')
    .populate('repairNotes.addedBy', 'name role');

  if (!repair) throw new ApiError(404, 'Repair request not found');

  const isOwner = repair.customer._id.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';
  let isAssignedTech = false;

  if (req.user.role === 'technician') {
    const technician = await Technician.findOne({ user: req.user._id });
    isAssignedTech = technician && repair.assignedTechnician && repair.assignedTechnician._id.toString() === technician._id.toString();
  }

  if (!isOwner && !isAdmin && !isAssignedTech) {
    throw new ApiError(403, 'You are not authorized to view this repair request');
  }

  new ApiResponse(res, 200, 'Repair request fetched', { repair });
});

// @desc    Assign a technician to a repair request
// @route   PUT /api/repairs/:id/assign
// @access  Private/Admin
const assignTechnician = asyncHandler(async (req, res) => {
  const { technicianId } = req.body;
  const repair = await RepairRequest.findById(req.params.id);
  if (!repair) throw new ApiError(404, 'Repair request not found');

  const technician = await Technician.findById(technicianId);
  if (!technician) throw new ApiError(404, 'Technician not found');

  repair.assignedTechnician = technician._id;
  repair.status = 'Assigned';
  repair.statusHistory.push({ status: 'Assigned', changedBy: req.user._id, note: `Assigned to technician` });
  await repair.save();

  new ApiResponse(res, 200, 'Technician assigned successfully', { repair });
});

// @desc    Update repair status (workflow progression)
// @route   PUT /api/repairs/:id/status
// @access  Private/Admin/Technician
const updateRepairStatus = asyncHandler(async (req, res) => {
  const { status, note } = req.body;
  const repair = await RepairRequest.findById(req.params.id);
  if (!repair) throw new ApiError(404, 'Repair request not found');

  repair.status = status;
  repair.statusHistory.push({ status, note: note || '', changedBy: req.user._id });

  if (status === 'Completed') {
    const technician = await Technician.findById(repair.assignedTechnician);
    if (technician) {
      technician.totalRepairsCompleted += 1;
      await technician.save();
    }
  }

  await repair.save();
  new ApiResponse(res, 200, 'Repair status updated successfully', { repair });
});

// @desc    Add a repair note (technician/admin)
// @route   POST /api/repairs/:id/notes
// @access  Private/Admin/Technician
const addRepairNote = asyncHandler(async (req, res) => {
  const { note } = req.body;
  const repair = await RepairRequest.findById(req.params.id);
  if (!repair) throw new ApiError(404, 'Repair request not found');

  repair.repairNotes.push({ note, addedBy: req.user._id });
  await repair.save();

  new ApiResponse(res, 200, 'Note added successfully', { repair });
});

// @desc    Update estimated / final cost
// @route   PUT /api/repairs/:id/cost
// @access  Private/Admin/Technician
const updateCost = asyncHandler(async (req, res) => {
  const { estimatedCost, finalCost } = req.body;
  const repair = await RepairRequest.findById(req.params.id);
  if (!repair) throw new ApiError(404, 'Repair request not found');

  if (estimatedCost !== undefined) repair.estimatedCost = estimatedCost;
  if (finalCost !== undefined) repair.finalCost = finalCost;
  await repair.save();

  new ApiResponse(res, 200, 'Cost updated successfully', { repair });
});

// @desc    Cancel a repair request (customer, only if not yet accepted)
// @route   PUT /api/repairs/:id/cancel
// @access  Private/Customer
const cancelRepairRequest = asyncHandler(async (req, res) => {
  const repair = await RepairRequest.findById(req.params.id);
  if (!repair) throw new ApiError(404, 'Repair request not found');

  if (repair.customer.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'You are not authorized to cancel this request');
  }
  if (!['Submitted', 'Accepted'].includes(repair.status)) {
    throw new ApiError(400, 'This repair request can no longer be cancelled');
  }

  repair.status = 'Cancelled';
  repair.statusHistory.push({ status: 'Cancelled', changedBy: req.user._id });
  await repair.save();

  new ApiResponse(res, 200, 'Repair request cancelled', { repair });
});

module.exports = {
  createRepairRequest,
  getMyRepairRequests,
  getAllRepairRequests,
  getRepairRequestById,
  assignTechnician,
  updateRepairStatus,
  addRepairNote,
  updateCost,
  cancelRepairRequest,
};
