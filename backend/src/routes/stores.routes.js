const express = require('express');
const { authenticate, authorize } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const { query } = require('express-validator');
const storesController = require('../controllers/stores.controller');
const ratingsController = require('../controllers/ratings.controller');
const { upsertRatingValidator } = require('../validators/rating.validator');

const router = express.Router();

router.use(authenticate, authorize('NORMAL_USER'));

const listStoresValidator = [
  query('name').optional().isString(),
  query('address').optional().isString(),
  query('sortBy').optional().isIn(['name', 'address', 'rating']).withMessage('Invalid sortBy'),
  query('order').optional().isIn(['asc', 'desc']).withMessage('order must be asc or desc'),
];

router.get('/', listStoresValidator, validate, storesController.listStoresForUser);
router.post('/:storeId/rating', upsertRatingValidator, validate, ratingsController.submitRating);
router.put('/:storeId/rating', upsertRatingValidator, validate, ratingsController.updateRating);

module.exports = router;
