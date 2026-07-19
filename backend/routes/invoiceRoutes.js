const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  createInvoice,
  getInvoices,
  getMyInvoices,
  getInvoiceById,
  updateInvoiceStatus,
  downloadInvoicePdf,
} = require('../controllers/invoiceController');
const { protect } = require('../middleware/auth');
const authorize = require('../middleware/roleCheck');
const validate = require('../middleware/validate');

router.post('/', protect, authorize('admin'), [body('repairRequestId').notEmpty()], validate, createInvoice);
router.get('/', protect, authorize('admin'), getInvoices);
router.get('/my-invoices', protect, authorize('customer'), getMyInvoices);
router.get('/:id', protect, getInvoiceById);
router.get('/:id/pdf', protect, downloadInvoicePdf);
router.put('/:id/status', protect, authorize('admin'), updateInvoiceStatus);

module.exports = router;
