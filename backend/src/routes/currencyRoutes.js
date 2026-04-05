const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/currencyController');

router.get('/', ctrl.getCurrencies);
router.get('/rates', ctrl.getRates);
router.get('/convert', ctrl.convert);

module.exports = router;
