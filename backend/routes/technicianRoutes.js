const express = require('express');
const router = express.Router();
const {
  getTechnicians,
  getTechnicianById,
  updateTechnician,
  deleteTechnician,
  getMyAssignedRepairs,
} = require('../controllers/technicianController');
const { protect } = require('../middleware/auth');
const authorize = require('../middleware/roleCheck');

router.get('/my-repairs', protect, authorize('technician'), getMyAssignedRepairs);
router.get('/', protect, authorize('admin'), getTechnicians);
router.get('/:id', protect, getTechnicianById);
router.put('/:id', protect, authorize('admin'), updateTechnician);
router.delete('/:id', protect, authorize('admin'), deleteTechnician);

module.exports = router;
