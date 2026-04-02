const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { requireRole } = require('../middleware/roleGuard');
const {
  getAllUsers,
  updateUserRole,
  toggleUserStatus
} = require('../controllers/userController');

// All user management routes require authentication + Admin role
router.use(authenticate);
router.use(requireRole(['ADMIN']));   // Only Admin can access these routes

router.get('/', getAllUsers);
router.patch('/:id/role', updateUserRole);
router.patch('/:id/status', toggleUserStatus);

module.exports = router;