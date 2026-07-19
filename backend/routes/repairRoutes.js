const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  createRepairRequest,
  getMyRepairRequests,
  getAllRepairRequests,
  getRepairRequestById,
  assignTechnician,
  updateRepairStatus,
  addRepairNote,
  updateCost,
  cancelRepairRequest,
} = require('../controllers/repairController');
const { protect } = require('../middleware/auth');
const authorize = require('../middleware/roleCheck');
const upload = require('../middleware/upload');
const validate = require('../middleware/validate');

router.post(
  '/',
  protect,
  authorize('customer'),
  upload.array('images', 5),
  [
    body('deviceType').notEmpty().withMessage('Device type is required'),
    body('brand').notEmpty().withMessage('Brand is required'),
    body('model').notEmpty().withMessage('Model is required'),
    body('issueDescription').notEmpty().withMessage('Issue description is required'),
  ],
  validate,
  createRepairRequest
);

router.get('/my-requests', protect, authorize('customer'), getMyRepairRequests);
router.get('/', protect, authorize('admin'), getAllRepairRequests);
router.get('/:id', protect, getRepairRequestById);

router.put('/:id/assign', protect, authorize('admin'), [body('technicianId').notEmpty()], validate, assignTechnician);
router.put(
  '/:id/status',
  protect,
  authorize('admin', 'technician'),
  [body('status').notEmpty().withMessage('Status is required')],
  validate,
  updateRepairStatus
);
router.post('/:id/notes', protect, authorize('admin', 'technician'), [body('note').notEmpty()], validate, addRepairNote);
router.put('/:id/cost', protect, authorize('admin', 'technician'), updateCost);
router.put('/:id/cancel', protect, authorize('customer'), cancelRepairRequest);

module.exports = router;
