const asyncHandler = require('../utils/asyncHandler');
const ratingsService = require('../services/ratings.service');

const submitRating = asyncHandler(async (req, res) => {
  const result = await ratingsService.submitRating(
    req.user.id,
    Number(req.params.storeId),
    req.body.value
  );
  res.status(201).json(result);
});

const updateRating = asyncHandler(async (req, res) => {
  const result = await ratingsService.updateRating(
    req.user.id,
    Number(req.params.storeId),
    req.body.value
  );
  res.json(result);
});

module.exports = { submitRating, updateRating };
