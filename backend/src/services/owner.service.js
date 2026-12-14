const prisma = require('../config/db');

const RATER_SORT_FIELDS = new Set(['name', 'email', 'rating', 'createdAt']);

function resolveSort(sortBy, order) {
  const field = RATER_SORT_FIELDS.has(sortBy) ? sortBy : 'createdAt';
  const direction = order === 'asc' ? 'ASC' : 'DESC';
  return { field, direction };
}

async function getDashboard(ownerUserId, { sortBy, order }) {
  const store = await prisma.store.findUnique({
    where: { ownerId: ownerUserId },
    select: { id: true, name: true, email: true, address: true },
  });

  if (!store) {
    return { message: 'No store assigned to this owner yet.', store: null, averageRating: null, totalRatings: 0, raters: [] };
  }

  const { field, direction } = resolveSort(sortBy, order);
  const orderColumn =
    field === 'name' ? 'u.name'
    : field === 'email' ? 'u.email'
    : field === 'rating' ? 'r.value'
    : 'r.createdAt';

  const [agg, raters] = await Promise.all([
    prisma.rating.aggregate({
      where: { storeId: store.id },
      _avg: { value: true },
      _count: { value: true },
    }),
    prisma.$queryRawUnsafe(
      `
      SELECT
        u.id AS userId,
        u.name,
        u.email,
        r.value AS rating,
        r.createdAt AS ratedAt
      FROM \`Rating\` r
      INNER JOIN \`User\` u ON u.id = r.userId
      WHERE r.storeId = ?
      ORDER BY ${orderColumn} ${direction}, u.id ASC
      `,
      store.id
    ),
  ]);

  const averageRating = agg._avg.value == null ? null : Math.round(agg._avg.value * 10) / 10;

  return {
    store,
    averageRating,
    totalRatings: agg._count.value,
    raters: raters.map((r) => ({
      userId: Number(r.userId),
      name: r.name,
      email: r.email,
      rating: Number(r.rating),
      ratedAt: r.ratedAt,
    })),
  };
}

module.exports = { getDashboard };
