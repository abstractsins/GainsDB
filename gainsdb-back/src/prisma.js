import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
<<<<<<< HEAD
import prismaClientPkg from "@prisma/client";

const { PrismaClient } = prismaClientPkg;
=======
import * as PrismaClientPackage from "@prisma/client";

const PrismaClient =
  PrismaClientPackage.PrismaClient ?? PrismaClientPackage.default?.PrismaClient;

if (!PrismaClient) {
  throw new Error("Unable to resolve PrismaClient from @prisma/client");
}
>>>>>>> dev

// Reuse a single client in development to avoid too many connections on reloads.
const globalForPrisma = globalThis;
const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is required for Prisma");
}

const adapter = new PrismaPg({ connectionString });

const prisma = globalForPrisma.prisma || new PrismaClient({ adapter });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

export default prisma;
