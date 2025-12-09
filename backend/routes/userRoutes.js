const express = require('express');
const router = express.Router();
const {
  getAllUsers,
  getDoctors,
  getUser,
  updateUser,
  deleteUser
} = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', protect, authorize('receptionist'), getAllUsers);
router.get('/doctors', getDoctors);
router.get('/:id', protect, getUser);
router.put('/:id', protect, updateUser);
router.delete('/:id', protect, authorize('receptionist'), deleteUser);

module.exports = router;
