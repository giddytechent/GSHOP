import { PrismaClient } from '@prisma/client';
export type { Prisma } from '@prisma/client';

declare global {
  namespace globalThis {
    var prismadb: PrismaClient
  }
}

const prisma = new PrismaClient()
if(process.env.NODE_ENV === "production") global.prismadb = prisma

export default prisma