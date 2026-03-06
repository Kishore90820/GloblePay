const express = require('express');
const paymentController = require('../controllers/paymentController');
const { auth } = require('../middleware/auth');

const router = express.Router();

router.post('/payments/send', auth, paymentController.send);
router.get('/payments/:id', auth, paymentController.getPayment);
router.get('/transactions', auth, paymentController.getTransactions);

module.exports = router;
