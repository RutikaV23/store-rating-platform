const prisma = require('../config/db');
const ApiError = require('../utils/ApiError');
const { hashPassword, comparePassword } = require('../utils/password');
const { signToken } = require('../utils/jwt');

const safeUserSelect = {
  id: true,
  name: true,
  email: true,
  address: true,
  role: true,
};

async function register({ name, email, address, password }) {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new ApiError(409, 'Email already registered', [{ field: 'email', msg: 'Email already exists' }]);
  }

  const hashed = await hashPassword(password);
  const user = await prisma.user.create({
    data: {
      name,
      email,
      address,
      password: hashed,
      role: 'NORMAL_USER',
    },
    select: safeUserSelect,
  });

  const token = signToken({ sub: user.id, role: user.role });
  return { token, user };
}

async function login({ email, password }) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const ok = await comparePassword(password, user.password);
  if (!ok) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const token = signToken({ sub: user.id, role: user.role });
  const safeUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    address: user.address,
    role: user.role,
  };
  return { token, user: safeUser };
}

async function getMe(userId) {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: safeUserSelect });
  if (!user) throw new ApiError(404, 'User not found');
  return user;
}

async function updatePassword(userId, { currentPassword, newPassword }) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new ApiError(404, 'User not found');

  const ok = await comparePassword(currentPassword, user.password);
  if (!ok) {
    throw new ApiError(400, 'Current password is incorrect', [
      { field: 'currentPassword', msg: 'Current password is incorrect' },
    ]);
  }

  if (currentPassword === newPassword) {
    throw new ApiError(400, 'New password must be different from current password', [
      { field: 'newPassword', msg: 'New password must be different from current password' },
    ]);
  }

  const hashed = await hashPassword(newPassword);
  await prisma.user.update({ where: { id: userId }, data: { password: hashed } });
  return { message: 'Password updated successfully' };
}

module.exports = { register, login, getMe, updatePassword, safeUserSelect };
