const prisma = require('../config/db');
const ApiError = require('../utils/ApiError');

async function getOverallRating(storeId) {
  const agg = await prisma.rating.aggregate({
    where: { storeId },
    _avg: { value: true },
  });
  return agg._avg.value == null ? null : Math.round(agg._avg.value * 10) / 10;
}

async function ensureStoreExists(storeId) {
  const store = await prisma.store.findUnique({ where: { id: storeId }, select: { id: true } });
  if (!store) throw new ApiError(404, 'Store not found');
  return store;
}

async function submitRating(userId, storeId, value) {
  await ensureStoreExists(storeId);

  const existing = await prisma.rating.findUnique({
    where: { userId_storeId: { userId, storeId } },
    select: { id: true },
  });
  if (existing) {
    throw new ApiError(409, 'You have already rated this store. Use update instead.');
  }

  await prisma.rating.create({ data: { userId, storeId, value } });

  const overallRating = await getOverallRating(storeId);
  return { overallRating, userRating: value };
}

async function updateRating(userId, storeId, value) {
  await ensureStoreExists(storeId);

  const existing = await prisma.rating.findUnique({
    where: { userId_storeId: { userId, storeId } },
    select: { id: true },
  });
  if (!existing) {
    throw new ApiError(404, 'Rating not found. Submit a rating first.');
  }

  await prisma.rating.update({
    where: { userId_storeId: { userId, storeId } },
    data: { value },
  });

  const overallRating = await getOverallRating(storeId);
  return { overallRating, userRating: value };
}

module.exports = { submitRating, updateRating, getOverallRating };
