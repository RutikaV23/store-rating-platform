const express = require('express');
const { authenticate, authorize } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const { createUserValidator } = require('../validators/user.validator');
const { createStoreValidator } = require('../validators/store.validator');
const adminController = require('../controllers/admin.controller');
const { query, param } = require('express-validator');

const router = express.Router();

router.use(authenticate, authorize('SYSTEM_ADMIN'));

const sortOrderValidator = [
  query('order').optional().isIn(['asc', 'desc']).withMessage('order must be asc or desc'),
];

const userListValidator = [
  query('name').optional().isString(),
  query('email').optional().isString(),
  query('address').optional().isString(),
  query('role').optional().isIn(['SYSTEM_ADMIN', 'NORMAL_USER', 'STORE_OWNER']).withMessage('Invalid role filter'),
  query('sortBy')
    .optional()
    .isIn(['name', 'email', 'address', 'role', 'createdAt'])
    .withMessage('Invalid sortBy'),
  ...sortOrderValidator,
];

const storeListValidator = [
  query('name').optional().isString(),
  query('email').optional().isString(),
  query('address').optional().isString(),
  query('sortBy')
    .optional()
    .isIn(['name', 'email', 'address', 'rating', 'createdAt'])
    .withMessage('Invalid sortBy'),
  ...sortOrderValidator,
];

const idParamValidator = [param('id').isInt({ min: 1 }).withMessage('Invalid id').toInt()];

router.get('/dashboard', adminController.getDashboard);
router.post('/users', createUserValidator, validate, adminController.createUser);
router.get('/users', userListValidator, validate, adminController.listUsers);
router.get('/users/:id', idParamValidator, validate, adminController.getUser);
router.get('/store-owners/available', adminController.listAvailableStoreOwners);
router.post('/stores', createStoreValidator, validate, adminController.createStore);
router.get('/stores', storeListValidator, validate, adminController.listStores);

module.exports = router;
