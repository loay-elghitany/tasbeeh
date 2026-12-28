import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function createPrisma(): PrismaClient | null {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) return null;

  try {
    const adapter = new PrismaPg({ connectionString });
    return new PrismaClient({ adapter });
  } catch (error) {
    console.error("Unable to initialize Prisma/PostgreSQL adapter:", error);
    return null;
  }
}

export const prisma = globalForPrisma.prisma ?? createPrisma();
if (prisma) globalForPrisma.prisma = prisma;

