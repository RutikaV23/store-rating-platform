const asyncHandler = require('../utils/asyncHandler');
const storesService = require('../services/stores.service');

const listStoresForUser = asyncHandler(async (req, res) => {
  const stores = await storesService.listStoresForUser({
    userId: req.user.id,
    name: req.query.name,
    address: req.query.address,
    sortBy: req.query.sortBy,
    order: req.query.order,
  });
  res.json({ stores });
});

module.exports = { listStoresForUser };
