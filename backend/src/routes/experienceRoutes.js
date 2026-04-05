const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/experienceController');

router.get('/', ctrl.getExperiences);
router.get('/slots', ctrl.getSlots);
router.get('/:id', ctrl.getExperienceById);

module.exports = router;
