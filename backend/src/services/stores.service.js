const prisma = require('../config/db');
const ApiError = require('../utils/ApiError');

const STORE_SORT_FIELDS = new Set(['name', 'email', 'address', 'rating', 'createdAt']);

function resolveSort(sortBy, order, allowed, fallback = 'name') {
  const field = allowed.has(sortBy) ? sortBy : fallback;
  const direction = order === 'desc' ? 'DESC' : 'ASC';
  return { field, direction };
}

function buildWhere({ name, email, address }) {
  const conditions = [];
  const params = [];

  if (name) {
    conditions.push('s.name LIKE ?');
    params.push(`%${name}%`);
  }
  if (email) {
    conditions.push('s.email LIKE ?');
    params.push(`%${email}%`);
  }
  if (address) {
    conditions.push('s.address LIKE ?');
    params.push(`%${address}%`);
  }

  const whereSql = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  return { whereSql, params };
}

async function createStore({ name, email, address, ownerId }) {
  const existing = await prisma.store.findUnique({ where: { email } });
  if (existing) {
    throw new ApiError(409, 'Store email already exists', [{ field: 'email', msg: 'Email already exists' }]);
  }

  if (ownerId !== undefined && ownerId !== null) {
    const owner = await prisma.user.findUnique({
      where: { id: ownerId },
      select: { id: true, role: true, store: { select: { id: true } } },
    });

    if (!owner) {
      throw new ApiError(400, 'Owner not found', [{ field: 'ownerId', msg: 'Owner not found' }]);
    }
    if (owner.role !== 'STORE_OWNER') {
      throw new ApiError(400, 'Selected user is not a store owner', [
        { field: 'ownerId', msg: 'User must have STORE_OWNER role' },
      ]);
    }
    if (owner.store) {
      throw new ApiError(400, 'Store owner already has a store', [
        { field: 'ownerId', msg: 'This store owner is already assigned to a store' },
      ]);
    }
  }

  const store = await prisma.store.create({
    data: {
      name,
      email,
      address,
      ownerId: ownerId ?? null,
    },
    select: { id: true, name: true, email: true, address: true, ownerId: true },
  });

  return store;
}

async function listStores({ name, email, address, sortBy, order }) {
  const { field, direction } = resolveSort(sortBy, order, STORE_SORT_FIELDS);
  const { whereSql, params } = buildWhere({ name, email, address });

  const orderColumn =
    field === 'rating'
      ? 'rating'
      : field === 'email'
      ? 's.email'
      : field === 'address'
      ? 's.address'
      : field === 'createdAt'
      ? 's.createdAt'
      : 's.name';

  // rating sort uses the computed aggregate; NULLS (no ratings) come last on DESC, first on ASC in MySQL depending on sort,
  // so we normalize with a secondary sort for stable output.
  const orderSql =
    field === 'rating'
      ? `ORDER BY rating IS NULL ASC, rating ${direction}, s.name ASC`
      : `ORDER BY ${orderColumn} ${direction}, s.id ASC`;

  const rows = await prisma.$queryRawUnsafe(
    `
    SELECT
      s.id,
      s.name,
      s.email,
      s.address,
      s.ownerId,
      ROUND(AVG(r.value), 1) AS rating
    FROM \`Store\` s
    LEFT JOIN \`Rating\` r ON r.storeId = s.id
    ${whereSql}
    GROUP BY s.id, s.name, s.email, s.address, s.ownerId, s.createdAt
    ${orderSql}
    `,
    ...params
  );

  // Prisma raw returns Decimal/number types depending on driver; normalize.
  return rows.map((row) => ({
    id: Number(row.id),
    name: row.name,
    email: row.email,
    address: row.address,
    ownerId: row.ownerId == null ? null : Number(row.ownerId),
    rating: row.rating == null ? null : Number(row.rating),
  }));
}

async function listStoresForUser({ userId, name, address, sortBy, order }) {
  const allowed = new Set(['name', 'address', 'rating']);
  const { field, direction } = resolveSort(sortBy, order, allowed, 'name');

  const conditions = [];
  const params = [userId];
  if (name) {
    conditions.push('s.name LIKE ?');
    params.push(`%${name}%`);
  }
  if (address) {
    conditions.push('s.address LIKE ?');
    params.push(`%${address}%`);
  }
  const whereSql = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const orderColumn = field === 'rating' ? 'overallRating' : field === 'address' ? 's.address' : 's.name';
  const orderSql =
    field === 'rating'
      ? `ORDER BY overallRating IS NULL ASC, overallRating ${direction}, s.name ASC`
      : `ORDER BY ${orderColumn} ${direction}, s.id ASC`;

  const rows = await prisma.$queryRawUnsafe(
    `
    SELECT
      s.id,
      s.name,
      s.address,
      ROUND(AVG(r.value), 1) AS overallRating,
      MAX(CASE WHEN r.userId = ? THEN r.value END) AS userRating
    FROM \`Store\` s
    LEFT JOIN \`Rating\` r ON r.storeId = s.id
    ${whereSql}
    GROUP BY s.id, s.name, s.address, s.createdAt
    ${orderSql}
    `,
    ...params
  );

  return rows.map((row) => ({
    id: Number(row.id),
    name: row.name,
    address: row.address,
    overallRating: row.overallRating == null ? null : Number(row.overallRating),
    userRating: row.userRating == null ? null : Number(row.userRating),
  }));
}

module.exports = { createStore, listStores, listStoresForUser, STORE_SORT_FIELDS };
