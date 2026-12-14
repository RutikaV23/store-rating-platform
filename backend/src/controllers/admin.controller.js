const asyncHandler = require('../utils/asyncHandler');
const adminService = require('../services/admin.service');
const usersService = require('../services/users.service');
const storesService = require('../services/stores.service');

const getDashboard = asyncHandler(async (req, res) => {
  const data = await adminService.getDashboard();
  res.json(data);
});

const createUser = asyncHandler(async (req, res) => {
  const user = await usersService.createUser(req.body);
  res.status(201).json({ user });
});

const listUsers = asyncHandler(async (req, res) => {
  const users = await usersService.listUsers(req.query);
  res.json({ users });
});

const getUser = asyncHandler(async (req, res) => {
  const user = await usersService.getUserById(Number(req.params.id));
  res.json({ user });
});

const listAvailableStoreOwners = asyncHandler(async (req, res) => {
  const users = await usersService.listAvailableStoreOwners();
  res.json({ users });
});

const createStore = asyncHandler(async (req, res) => {
  const store = await storesService.createStore(req.body);
  res.status(201).json({ store });
});

const listStores = asyncHandler(async (req, res) => {
  const stores = await storesService.listStores(req.query);
  res.json({ stores });
});

module.exports = {
  getDashboard,
  createUser,
  listUsers,
  getUser,
  listAvailableStoreOwners,
  createStore,
  listStores,
};
