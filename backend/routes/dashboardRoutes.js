const express = require('express');
const router = express.Router();
const { getAdminStats, getCustomerStats, getTechnicianStats } = require('../controllers/dashboardController');
const { protect } = require('../middleware/auth');
const authorize = require('../middleware/roleCheck');

router.get('/admin', protect, authorize('admin'), getAdminStats);
router.get('/customer', protect, authorize('customer'), getCustomerStats);
router.get('/technician', protect, authorize('technician'), getTechnicianStats);

module.exports = router;
