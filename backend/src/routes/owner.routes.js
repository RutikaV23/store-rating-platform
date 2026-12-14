const express = require('express');
const { query } = require('express-validator');
const { authenticate, authorize } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const ownerController = require('../controllers/owner.controller');

const router = express.Router();

router.use(authenticate, authorize('STORE_OWNER'));

const dashboardValidator = [
  query('sortBy').optional().isIn(['name', 'email', 'rating', 'createdAt']).withMessage('Invalid sortBy'),
  query('order').optional().isIn(['asc', 'desc']).withMessage('order must be asc or desc'),
];

router.get('/dashboard', dashboardValidator, validate, ownerController.getDashboard);

module.exports = router;
