const express = require('express');
const router = express.Router();
const { loginUser, registerUser, getSupportUsers } = require('../controllers/authController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/login', loginUser);
router.post('/register', registerUser);
router.get('/support', protect, authorize('manager'), getSupportUsers);

module.exports = router;
