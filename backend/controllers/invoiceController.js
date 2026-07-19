const asyncHandler = require('express-async-handler');
const Invoice = require('../models/Invoice');
const RepairRequest = require('../models/RepairRequest');
const ApiResponse = require('../utils/apiResponse');
const ApiError = require('../utils/apiError');
const { buildPagination } = require('../utils/paginate');
const generateInvoicePdf = require('../utils/invoicePdf');

// @desc    Generate an invoice for a repair request
// @route   POST /api/invoices
// @access  Private/Admin
const createInvoice = asyncHandler(async (req, res) => {
  const { repairRequestId, items, taxRate, discount, paymentMethod } = req.body;

  const repair = await RepairRequest.findById(repairRequestId);
  if (!repair) throw new ApiError(404, 'Repair request not found');

  const existing = await Invoice.findOne({ repairRequest: repairRequestId });
  if (existing) throw new ApiError(400, 'An invoice already exists for this repair request');

  const finalItems =
    items && items.length
      ? items.map((i) => ({ ...i, total: i.quantity * i.unitPrice }))
      : [
          {
            description: `Repair service - ${repair.deviceType} ${repair.brand} ${repair.model}`,
            quantity: 1,
            unitPrice: repair.finalCost || repair.estimatedCost,
            total: repair.finalCost || repair.estimatedCost,
          },
        ];

  const subtotal = finalItems.reduce((sum, i) => sum + i.total, 0);
  const tax = taxRate !== undefined ? taxRate : 0.18;
  const taxAmount = subtotal * tax;
  const disc = discount || 0;
  const grandTotal = subtotal + taxAmount - disc;

  const invoice = await Invoice.create({
    repairRequest: repair._id,
    customer: repair.customer,
    items: finalItems,
    subtotal,
    taxRate: tax,
    taxAmount,
    discount: disc,
    grandTotal,
    paymentMethod: paymentMethod || 'Cash',
  });

  new ApiResponse(res, 201, 'Invoice created successfully', { invoice });
});

// @desc    List invoices (search/filter/paginate)
// @route   GET /api/invoices
// @access  Private/Admin
const getInvoices = asyncHandler(async (req, res) => {
  const { page, limit, skip, sort } = buildPagination(req.query);
  const filter = {};
  if (req.query.status) filter.status = req.query.status;

  let query = Invoice.find(filter).populate('customer', 'name email').populate('repairRequest', 'ticketNumber deviceType brand model');

  if (req.query.search) {
    const re = new RegExp(req.query.search, 'i');
    filter.invoiceNumber = re;
  }

  const [invoices, total] = await Promise.all([
    Invoice.find(filter)
      .populate('customer', 'name email')
      .populate('repairRequest', 'ticketNumber deviceType brand model')
      .sort(sort)
      .skip(skip)
      .limit(limit),
    Invoice.countDocuments(filter),
  ]);

  new ApiResponse(res, 200, 'Invoices fetched', invoices, {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  });
});

// @desc    Get invoices for the logged-in customer
// @route   GET /api/invoices/my-invoices
// @access  Private/Customer
const getMyInvoices = asyncHandler(async (req, res) => {
  const { page, limit, skip, sort } = buildPagination(req.query);
  const filter = { customer: req.user._id };

  const [invoices, total] = await Promise.all([
    Invoice.find(filter).populate('repairRequest', 'ticketNumber deviceType brand model').sort(sort).skip(skip).limit(limit),
    Invoice.countDocuments(filter),
  ]);

  new ApiResponse(res, 200, 'Invoices fetched', invoices, {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  });
});

// @desc    Get single invoice
// @route   GET /api/invoices/:id
// @access  Private
const getInvoiceById = asyncHandler(async (req, res) => {
  const invoice = await Invoice.findById(req.params.id)
    .populate('customer', 'name email phone')
    .populate('repairRequest');

  if (!invoice) throw new ApiError(404, 'Invoice not found');

  const isOwner = invoice.customer._id.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'admin') {
    throw new ApiError(403, 'You are not authorized to view this invoice');
  }

  new ApiResponse(res, 200, 'Invoice fetched', { invoice });
});

// @desc    Update invoice status (mark paid/refunded)
// @route   PUT /api/invoices/:id/status
// @access  Private/Admin
const updateInvoiceStatus = asyncHandler(async (req, res) => {
  const invoice = await Invoice.findById(req.params.id);
  if (!invoice) throw new ApiError(404, 'Invoice not found');

  invoice.status = req.body.status;
  await invoice.save();

  new ApiResponse(res, 200, 'Invoice status updated', { invoice });
});

// @desc    Download invoice as PDF
// @route   GET /api/invoices/:id/pdf
// @access  Private
const downloadInvoicePdf = asyncHandler(async (req, res) => {
  const invoice = await Invoice.findById(req.params.id).populate('repairRequest').populate('customer', 'name email');
  if (!invoice) throw new ApiError(404, 'Invoice not found');

  const isOwner = invoice.customer._id.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'admin') {
    throw new ApiError(403, 'You are not authorized to download this invoice');
  }

  generateInvoicePdf(res, invoice, invoice.repairRequest);
});

module.exports = {
  createInvoice,
  getInvoices,
  getMyInvoices,
  getInvoiceById,
  updateInvoiceStatus,
  downloadInvoicePdf,
};
