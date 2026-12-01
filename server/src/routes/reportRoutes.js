const { Router } = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const reportController = require('../controllers/reportController');

const router = Router();

router.use(authMiddleware);

router.get('/daily', reportController.daily);
router.get('/month-to-date', reportController.monthToDate);
router.get('/monthly', reportController.monthly);

module.exports = router;
