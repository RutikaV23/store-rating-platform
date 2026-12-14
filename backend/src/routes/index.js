const express = require('express');
const authRoutes = require('./auth.routes');
const adminRoutes = require('./admin.routes');
const storesRoutes = require('./stores.routes');
const ownerRoutes = require('./owner.routes');

const router = express.Router();

router.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

router.use('/auth', authRoutes);
router.use('/admin', adminRoutes);
router.use('/stores', storesRoutes);
router.use('/owner', ownerRoutes);

module.exports = router;
