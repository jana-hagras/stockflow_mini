import 'dotenv/config';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { PrismaClient } from '../generated/prisma/client.js';

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error('DATABASE_URL is not set in .env');
}

const url = new URL(databaseUrl);

const adapter = new PrismaMariaDb({
  host: url.hostname,
  port: Number(url.port || 3306),
  user: decodeURIComponent(url.username),
  password: decodeURIComponent(url.password),
  database: url.pathname.replace(/^\//, ''),
  connectionLimit: Number(url.searchParams.get('connection_limit') ?? 5),
});

const prisma = new PrismaClient({ adapter });

const seedProducts = [
  { name: 'Laptop', currentStock: 10 },
  { name: 'Keyboard', currentStock: 25 },
  { name: 'Monitor', currentStock: 5 },
  { name: 'Mouse', currentStock: 40 },
];

async function main() {
  console.log('Seeding database...');

  await prisma.$transaction(async (tx) => {
    await tx.stockMovement.deleteMany();
    await tx.product.deleteMany();

    for (const product of seedProducts) {
      await tx.product.create({
        data: {
          ...product,
          movements: {
            create: {
              movementType: 'IN',
              quantity: product.currentStock,
              note: 'Initial stock',
            },
          },
        },
      });
    }
  });

  const [productCount, movementCount] = await Promise.all([
    prisma.product.count(),
    prisma.stockMovement.count(),
  ]);

  console.log(`Seed completed: ${productCount} products, ${movementCount} movements.`);
}

main()
  .catch((e) => {
    console.error('Seed failed:', e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });