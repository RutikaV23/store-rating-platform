const request = require('supertest');

process.env.DATABASE_URL = process.env.DATABASE_URL || 'mysql://user:pass@localhost:3306/store_rating';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret';
process.env.JWT_EXPIRES_IN = '1h';
process.env.NODE_ENV = 'test';

const mockPrisma = {
  user: {
    findUnique: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    count: jest.fn(),
  },
  store: {
    findUnique: jest.fn(),
    create: jest.fn(),
    count: jest.fn(),
  },
  rating: {
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    aggregate: jest.fn(),
    count: jest.fn(),
  },
  $queryRawUnsafe: jest.fn(),
  $connect: jest.fn(),
  $disconnect: jest.fn(),
};

jest.mock('../src/config/db', () => mockPrisma);
jest.mock('bcrypt', () => ({
  hash: jest.fn(async (v) => `hashed:${v}`),
  compare: jest.fn(async (plain, hashed) => hashed === `hashed:${plain}`),
}));

const app = require('../src/app');
const bcrypt = require('bcrypt');

const adminUser = { id: 1, name: 'System Administrator Account', email: 'admin@storerating.local', address: '1 Admin Plaza', role: 'SYSTEM_ADMIN', password: 'hashed:Admin@123' };
const normalUser = { id: 2, name: 'Alice Normal User Account', email: 'alice@storerating.local', address: '10 Lake Road', role: 'NORMAL_USER', password: 'hashed:User@1234' };
const ownerUser = { id: 3, name: 'Green Grocers Store Owner', email: 'owner1@storerating.local', address: '22 Market Street', role: 'STORE_OWNER', password: 'hashed:Owner@123' };

function tokenFor(user) {
  const jwt = require('jsonwebtoken');
  return jwt.sign({ sub: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1h' });
}

beforeEach(() => {
  jest.clearAllMocks();
});

describe('Auth', () => {
  test('registers a normal user and returns token', async () => {
    mockPrisma.user.findUnique.mockResolvedValueOnce(null);
    mockPrisma.user.create.mockResolvedValueOnce({ id: 10, name: 'New Normal User Account', email: 'new@test.local', address: '1 Test Street Address Here', role: 'NORMAL_USER' });

    const res = await request(app).post('/api/auth/register').send({
      name: 'New Normal User Account',
      email: 'new@test.local',
      address: '1 Test Street Address Here',
      password: 'NewUser@1',
    });

    expect(res.status).toBe(201);
    expect(res.body.user.role).toBe('NORMAL_USER');
    expect(res.body.token).toBeTruthy();
    expect(res.body.user.password).toBeUndefined();
    expect(mockPrisma.user.create.mock.calls[0][0].data.role).toBe('NORMAL_USER');
  });

  test('rejects invalid registration payload', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'User123',
      email: 'bad',
      address: '',
      password: 'weak',
    });
    expect(res.status).toBe(400);
    expect(res.body.errors.length).toBeGreaterThan(0);
  });

  test('logs in and returns token + user', async () => {
    mockPrisma.user.findUnique.mockResolvedValueOnce(normalUser);
    const res = await request(app).post('/api/auth/login').send({ email: normalUser.email, password: 'User@1234' });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeTruthy();
    expect(res.body.user).toMatchObject({ id: normalUser.id, role: 'NORMAL_USER' });
    expect(res.body.user.password).toBeUndefined();
  });

  test('rejects invalid login', async () => {
    mockPrisma.user.findUnique.mockResolvedValueOnce(normalUser);
    const res = await request(app).post('/api/auth/login').send({ email: normalUser.email, password: 'Wrong@123' });
    expect(res.status).toBe(401);
  });
});

describe('Role authorization', () => {
  test('rejects unauthenticated admin access', async () => {
    const res = await request(app).get('/api/admin/dashboard');
    expect(res.status).toBe(401);
  });

  test('rejects non-admin on admin route (403)', async () => {
    mockPrisma.user.findUnique.mockResolvedValueOnce({ id: normalUser.id, name: normalUser.name, email: normalUser.email, address: normalUser.address, role: normalUser.role });
    const res = await request(app).get('/api/admin/dashboard').set('Authorization', `Bearer ${tokenFor(normalUser)}`);
    expect(res.status).toBe(403);
  });

  test('rejects admin on normal-user store route (403)', async () => {
    mockPrisma.user.findUnique.mockResolvedValueOnce({ id: adminUser.id, name: adminUser.name, email: adminUser.email, address: adminUser.address, role: adminUser.role });
    const res = await request(app).get('/api/stores').set('Authorization', `Bearer ${tokenFor(adminUser)}`);
    expect(res.status).toBe(403);
  });

  test('rejects normal user on owner dashboard (403)', async () => {
    mockPrisma.user.findUnique.mockResolvedValueOnce({ id: normalUser.id, name: normalUser.name, email: normalUser.email, address: normalUser.address, role: normalUser.role });
    const res = await request(app).get('/api/owner/dashboard').set('Authorization', `Bearer ${tokenFor(normalUser)}`);
    expect(res.status).toBe(403);
  });
});

describe('Admin create user/store', () => {
  test('admin creates a user', async () => {
    mockPrisma.user.findUnique
      .mockResolvedValueOnce({ id: adminUser.id, name: adminUser.name, email: adminUser.email, address: adminUser.address, role: adminUser.role }) // auth
      .mockResolvedValueOnce(null); // email uniqueness
    mockPrisma.user.create.mockResolvedValueOnce({ id: 20, name: 'Created By Admin User Name', email: 'created@test.local', address: '99 Admin St', role: 'NORMAL_USER' });

    const res = await request(app)
      .post('/api/admin/users')
      .set('Authorization', `Bearer ${tokenFor(adminUser)}`)
      .send({ name: 'Created By Admin User Name', email: 'created@test.local', address: '99 Admin St', password: 'Valid@123', role: 'NORMAL_USER' });

    expect(res.status).toBe(201);
    expect(res.body.user.email).toBe('created@test.local');
    expect(bcrypt.hash).toHaveBeenCalled();
  });

  test('admin create store validates owner', async () => {
    mockPrisma.user.findUnique
      .mockResolvedValueOnce({ id: adminUser.id, name: adminUser.name, email: adminUser.email, address: adminUser.address, role: adminUser.role }) // auth
      .mockResolvedValueOnce(null); // owner lookup
    mockPrisma.store.findUnique.mockResolvedValueOnce(null); // store email uniqueness

    const res = await request(app)
      .post('/api/admin/stores')
      .set('Authorization', `Bearer ${tokenFor(adminUser)}`)
      .send({ name: 'Admin Created Store Name', email: 'adminstore@test.local', address: '500 Market Road, City', ownerId: 999 });

    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/Owner not found/);
  });

  test('admin creates a store', async () => {
    mockPrisma.user.findUnique
      .mockResolvedValueOnce({ id: adminUser.id, name: adminUser.name, email: adminUser.email, address: adminUser.address, role: adminUser.role }) // auth
      .mockResolvedValueOnce({ id: 3, role: 'STORE_OWNER', store: null }); // owner lookup
    mockPrisma.store.findUnique.mockResolvedValueOnce(null); // email uniqueness
    mockPrisma.store.create.mockResolvedValueOnce({ id: 5, name: 'Admin Created Store Name', email: 'adminstore@test.local', address: '500 Market Road, City', ownerId: 3 });

    const res = await request(app)
      .post('/api/admin/stores')
      .set('Authorization', `Bearer ${tokenFor(adminUser)}`)
      .send({ name: 'Admin Created Store Name', email: 'adminstore@test.local', address: '500 Market Road, City', ownerId: 3 });

    expect(res.status).toBe(201);
    expect(res.body.store.ownerId).toBe(3);
  });
});

describe('Ratings submit + modify', () => {
  test('submits a rating', async () => {
    mockPrisma.user.findUnique.mockResolvedValueOnce({ id: normalUser.id, name: normalUser.name, email: normalUser.email, address: normalUser.address, role: normalUser.role }); // auth
    mockPrisma.store.findUnique.mockResolvedValueOnce({ id: 1 }); // store exists
    mockPrisma.rating.findUnique.mockResolvedValueOnce(null); // not rated yet
    mockPrisma.rating.create.mockResolvedValueOnce({ id: 1, userId: 2, storeId: 1, value: 5 });
    mockPrisma.rating.aggregate.mockResolvedValueOnce({ _avg: { value: 4.5 } });

    const res = await request(app)
      .post('/api/stores/1/rating')
      .set('Authorization', `Bearer ${tokenFor(normalUser)}`)
      .send({ value: 5 });

    expect(res.status).toBe(201);
    expect(res.body).toEqual({ overallRating: 4.5, userRating: 5 });
  });

  test('rejects duplicate rating (409)', async () => {
    mockPrisma.user.findUnique.mockResolvedValueOnce({ id: normalUser.id, name: normalUser.name, email: normalUser.email, address: normalUser.address, role: normalUser.role });
    mockPrisma.store.findUnique.mockResolvedValueOnce({ id: 1 });
    mockPrisma.rating.findUnique.mockResolvedValueOnce({ id: 99 });

    const res = await request(app)
      .post('/api/stores/1/rating')
      .set('Authorization', `Bearer ${tokenFor(normalUser)}`)
      .send({ value: 4 });

    expect(res.status).toBe(409);
  });

  test('modifies a rating', async () => {
    mockPrisma.user.findUnique.mockResolvedValueOnce({ id: normalUser.id, name: normalUser.name, email: normalUser.email, address: normalUser.address, role: normalUser.role });
    mockPrisma.store.findUnique.mockResolvedValueOnce({ id: 1 });
    mockPrisma.rating.findUnique.mockResolvedValueOnce({ id: 99 });
    mockPrisma.rating.update.mockResolvedValueOnce({ id: 99, userId: 2, storeId: 1, value: 3 });
    mockPrisma.rating.aggregate.mockResolvedValueOnce({ _avg: { value: 4.0 } });

    const res = await request(app)
      .put('/api/stores/1/rating')
      .set('Authorization', `Bearer ${tokenFor(normalUser)}`)
      .send({ value: 3 });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ overallRating: 4, userRating: 3 });
  });

  test('returns 404 when modifying non-existent rating', async () => {
    mockPrisma.user.findUnique.mockResolvedValueOnce({ id: normalUser.id, name: normalUser.name, email: normalUser.email, address: normalUser.address, role: normalUser.role });
    mockPrisma.store.findUnique.mockResolvedValueOnce({ id: 1 });
    mockPrisma.rating.findUnique.mockResolvedValueOnce(null);

    const res = await request(app)
      .put('/api/stores/1/rating')
      .set('Authorization', `Bearer ${tokenFor(normalUser)}`)
      .send({ value: 3 });

    expect(res.status).toBe(404);
  });

  test('rejects invalid rating value', async () => {
    mockPrisma.user.findUnique.mockResolvedValueOnce({ id: normalUser.id, name: normalUser.name, email: normalUser.email, address: normalUser.address, role: normalUser.role });
    const res = await request(app)
      .post('/api/stores/1/rating')
      .set('Authorization', `Bearer ${tokenFor(normalUser)}`)
      .send({ value: 6 });
    expect(res.status).toBe(400);
  });
});

describe('Owner dashboard', () => {
  test('returns store average and raters', async () => {
    mockPrisma.user.findUnique.mockResolvedValueOnce({ id: ownerUser.id, name: ownerUser.name, email: ownerUser.email, address: ownerUser.address, role: ownerUser.role }); // auth
    mockPrisma.store.findUnique.mockResolvedValueOnce({ id: 10, name: 'Green Grocers Fresh Market', email: 'contact@greengrocers.local', address: '22 Market Street' });
    mockPrisma.rating.aggregate.mockResolvedValueOnce({ _avg: { value: 4.3333 }, _count: { value: 2 } });
    mockPrisma.$queryRawUnsafe.mockResolvedValueOnce([
      { userId: 2, name: normalUser.name, email: normalUser.email, rating: 5, ratedAt: new Date('2026-01-01T00:00:00Z') },
      { userId: 4, name: 'Bob Normal User Account', email: 'bob@storerating.local', rating: 4, ratedAt: new Date('2026-01-02T00:00:00Z') },
    ]);

    const res = await request(app)
      .get('/api/owner/dashboard?sortBy=rating&order=desc')
      .set('Authorization', `Bearer ${tokenFor(ownerUser)}`);

    expect(res.status).toBe(200);
    expect(res.body.store.name).toBe('Green Grocers Fresh Market');
    expect(res.body.averageRating).toBe(4.3);
    expect(res.body.totalRatings).toBe(2);
    expect(res.body.raters).toHaveLength(2);
    expect(res.body.raters[0].rating).toBe(5);
  });

  test('returns clear message when owner has no store', async () => {
    mockPrisma.user.findUnique.mockResolvedValueOnce({ id: ownerUser.id, name: ownerUser.name, email: ownerUser.email, address: ownerUser.address, role: ownerUser.role });
    mockPrisma.store.findUnique.mockResolvedValueOnce(null);

    const res = await request(app)
      .get('/api/owner/dashboard')
      .set('Authorization', `Bearer ${tokenFor(ownerUser)}`);

    expect(res.status).toBe(200);
    expect(res.body.store).toBeNull();
    expect(res.body.message).toMatch(/No store assigned/);
  });
});
