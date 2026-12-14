const asyncHandler = require('../utils/asyncHandler');
const ownerService = require('../services/owner.service');

const getDashboard = asyncHandler(async (req, res) => {
  const data = await ownerService.getDashboard(req.user.id, {
    sortBy: req.query.sortBy,
    order: req.query.order,
  });
  res.json(data);
});

module.exports = { getDashboard };
