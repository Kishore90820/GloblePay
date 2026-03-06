const express = require('express');
const fxController = require('../controllers/fxController');

const router = express.Router();

router.get('/fx/rates', fxController.getRates);
router.get('/fx/convert', fxController.convert);

module.exports = router;

