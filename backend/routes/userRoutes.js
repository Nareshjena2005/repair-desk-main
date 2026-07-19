const express = require('express');
const router = express.Router();
const { updateProfile, getCustomers, getUserById, toggleUserStatus, deleteUser } = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const authorize = require('../middleware/roleCheck');

router.put('/profile', protect, updateProfile);
router.get('/customers', protect, authorize('admin'), getCustomers);
router.get('/:id', protect, authorize('admin'), getUserById);
router.put('/:id/status', protect, authorize('admin'), toggleUserStatus);
router.delete('/:id', protect, authorize('admin'), deleteUser);

module.exports = router;
