const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/chatController');
const rateLimit = require('express-rate-limit');

const chatLimit = rateLimit({ windowMs: 60 * 1000, max: 20 });
router.post('/', chatLimit, ctrl.chat);

module.exports = router;
