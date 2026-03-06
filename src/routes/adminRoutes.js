const express = require('express');
const adminController = require('../controllers/adminController');
const { auth, adminOnly } = require('../middleware/auth');

const router = express.Router();

// Only require auth + admin for admin paths; let other routes (e.g. /fx/rates) fall through
router.use((req, res, next) => {
  if (req.path.startsWith('/admin') || req.path === '/fraud/flags') {
    return auth(req, res, (err) => (err ? next(err) : adminOnly(req, res, next)));
  }
  next();
});

router.post('/admin/users/:id/freeze', adminController.freezeUser);
router.post('/admin/users/:id/unfreeze', adminController.unfreezeUser);
router.post('/admin/payments/:id/reverse', adminController.reversePayment);
router.get('/admin/transactions', adminController.getTransactions);
router.get('/fraud/flags', adminController.getFraudFlags);

module.exports = router;
