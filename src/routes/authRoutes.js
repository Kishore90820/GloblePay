const express = require('express');
const authController = require('../controllers/authController');
const { auth } = require('../middleware/auth');

const router = express.Router();

router.post('/auth/signup', authController.signup);
router.post('/auth/login', authController.login);
router.get('/me', auth, authController.me);
router.get('/me/wallets', auth, authController.getWallets);
router.get('/me/balance', auth, authController.getBalance);
router.get('/users/search', auth, authController.searchUsers);

module.exports = router;
