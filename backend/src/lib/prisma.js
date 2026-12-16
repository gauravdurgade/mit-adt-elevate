import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis;

export const prisma =
  globalForPrisma.__studentpulsePrisma ||
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.__studentpulsePrisma = prisma;
}

export async function checkDatabaseHealth() {
  if (!process.env.DATABASE_URL) {
    return {
      configured: false,
      connected: false,
      message: 'DATABASE_URL is not configured in environment.',
    };
  }

  const startedAt = Date.now();
  try {
    await prisma.$queryRaw`SELECT 1`;
    return {
      configured: true,
      connected: true,
      latencyMs: Date.now() - startedAt,
    };
  } catch (err) {
    return {
      configured: true,
      connected: false,
      message: err?.message || 'Database health check failed.',
    };
  }
}
