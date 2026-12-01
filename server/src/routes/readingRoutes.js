const { Router } = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const readingController = require('../controllers/readingController');

const router = Router();

router.use(authMiddleware);

router.post('/', readingController.create);
router.get('/', readingController.list);
router.get('/:id', readingController.getById);
router.put('/:id', readingController.replace);
router.patch('/:id', readingController.patch);
router.delete('/:id', readingController.remove);

module.exports = router;
