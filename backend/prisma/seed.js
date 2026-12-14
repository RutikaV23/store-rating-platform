const { PrismaClient, Role } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function hash(password) {
  return bcrypt.hash(password, 10);
}

async function main() {
  const adminPassword = await hash('Admin@123');
  const ownerPassword = await hash('Owner@123');
  const userPassword = await hash('User@1234');

  const admin = await prisma.user.upsert({
    where: { email: 'admin@storerating.local' },
    update: {},
    create: {
      name: 'System Administrator Account',
      email: 'admin@storerating.local',
      password: adminPassword,
      address: '1 Admin Plaza, Headquarters City, 100001',
      role: Role.SYSTEM_ADMIN,
    },
  });

  const ownerOne = await prisma.user.upsert({
    where: { email: 'owner1@storerating.local' },
    update: {},
    create: {
      name: 'Green Grocers Store Owner',
      email: 'owner1@storerating.local',
      password: ownerPassword,
      address: '22 Market Street, Springfield, 200001',
      role: Role.STORE_OWNER,
    },
  });

  const ownerTwo = await prisma.user.upsert({
    where: { email: 'owner2@storerating.local' },
    update: {},
    create: {
      name: 'Urban Electronics Store Owner',
      email: 'owner2@storerating.local',
      password: ownerPassword,
      address: '45 Tech Avenue, Metropolis, 300001',
      role: Role.STORE_OWNER,
    },
  });

  const userOne = await prisma.user.upsert({
    where: { email: 'alice@storerating.local' },
    update: {},
    create: {
      name: 'Alice Normal User Account',
      email: 'alice@storerating.local',
      password: userPassword,
      address: '10 Lake Road, River Town, 400001',
      role: Role.NORMAL_USER,
    },
  });

  const userTwo = await prisma.user.upsert({
    where: { email: 'bob@storerating.local' },
    update: {},
    create: {
      name: 'Bob Normal User Account',
      email: 'bob@storerating.local',
      password: userPassword,
      address: '77 Hill Street, Valley City, 500001',
      role: Role.NORMAL_USER,
    },
  });

  const userThree = await prisma.user.upsert({
    where: { email: 'carol@storerating.local' },
    update: {},
    create: {
      name: 'Carol Normal User Account',
      email: 'carol@storerating.local',
      password: userPassword,
      address: '9 Garden Lane, Sunset Town, 600001',
      role: Role.NORMAL_USER,
    },
  });

  const storeOne = await prisma.store.upsert({
    where: { email: 'contact@greengrocers.local' },
    update: {},
    create: {
      name: 'Green Grocers Fresh Market',
      email: 'contact@greengrocers.local',
      address: '22 Market Street, Springfield, 200001',
      ownerId: ownerOne.id,
    },
  });

  const storeTwo = await prisma.store.upsert({
    where: { email: 'hello@urbanelectronics.local' },
    update: {},
    create: {
      name: 'Urban Electronics Megastore',
      email: 'hello@urbanelectronics.local',
      address: '45 Tech Avenue, Metropolis, 300001',
      ownerId: ownerTwo.id,
    },
  });

  const ratings = [
    { userId: userOne.id, storeId: storeOne.id, value: 5 },
    { userId: userTwo.id, storeId: storeOne.id, value: 4 },
    { userId: userThree.id, storeId: storeOne.id, value: 3 },
    { userId: userOne.id, storeId: storeTwo.id, value: 4 },
    { userId: userTwo.id, storeId: storeTwo.id, value: 2 },
  ];

  for (const rating of ratings) {
    await prisma.rating.upsert({
      where: {
        userId_storeId: { userId: rating.userId, storeId: rating.storeId },
      },
      update: { value: rating.value },
      create: rating,
    });
  }

  console.log('Seed complete:', {
    admin: admin.email,
    owners: [ownerOne.email, ownerTwo.email],
    users: [userOne.email, userTwo.email, userThree.email],
    stores: [storeOne.email, storeTwo.email],
    ratings: ratings.length,
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
