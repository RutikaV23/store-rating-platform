const prisma = require('../config/db');
const ApiError = require('../utils/ApiError');
const { hashPassword } = require('../utils/password');
const { safeUserSelect } = require('./auth.service');

const USER_SORT_FIELDS = new Set(['name', 'email', 'address', 'role', 'createdAt']);

function resolveSort(sortBy, order, allowed, fallback = 'name') {
  const field = allowed.has(sortBy) ? sortBy : fallback;
  const direction = order === 'desc' ? 'desc' : 'asc';
  return { field, direction };
}

async function createUser({ name, email, address, password, role }) {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new ApiError(409, 'Email already registered', [{ field: 'email', msg: 'Email already exists' }]);
  }

  const hashed = await hashPassword(password);
  const user = await prisma.user.create({
    data: { name, email, address, password: hashed, role },
    select: safeUserSelect,
  });
  return user;
}

async function listUsers({ name, email, address, role, sortBy, order }) {
  const { field, direction } = resolveSort(sortBy, order, USER_SORT_FIELDS);

  const where = {};
  if (name) where.name = { contains: name };
  if (email) where.email = { contains: email };
  if (address) where.address = { contains: address };
  if (role) where.role = role;

  const users = await prisma.user.findMany({
    where,
    select: safeUserSelect,
    orderBy: { [field]: direction },
  });

  return users;
}

async function getUserById(id) {
  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      ...safeUserSelect,
      store: {
        select: {
          id: true,
          name: true,
          email: true,
          address: true,
        },
      },
    },
  });

  if (!user) throw new ApiError(404, 'User not found');

  let rating = null;
  if (user.role === 'STORE_OWNER' && user.store) {
    const agg = await prisma.rating.aggregate({
      where: { storeId: user.store.id },
      _avg: { value: true },
    });
    rating = agg._avg.value == null ? null : Math.round(agg._avg.value * 10) / 10;
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    address: user.address,
    role: user.role,
    ...(user.role === 'STORE_OWNER'
      ? { store: user.store ? { ...user.store, rating } : null }
      : {}),
  };
}

async function listAvailableStoreOwners() {
  const owners = await prisma.user.findMany({
    where: {
      role: 'STORE_OWNER',
      store: null,
    },
    select: { id: true, name: true, email: true },
    orderBy: { name: 'asc' },
  });
  return owners;
}

module.exports = { createUser, listUsers, getUserById, listAvailableStoreOwners };
