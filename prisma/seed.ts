import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";

// Create Prisma adapter with LibSQL configuration
const adapter = new PrismaLibSql({
  url: process.env.DATABASE_URL ?? "file:./dev.db",
});

// Create Prisma client
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Seeding database...");

  // Clear existing data
  await prisma.user.deleteMany();

  // Create sample users
  const users = await Promise.all([
    prisma.user.create({
      data: {
        email: "admin@lagoonads.com",
        name: "Admin User",
      },
    }),
    prisma.user.create({
      data: {
        email: "demo@lagoonads.com",
        name: "Demo User",
      },
    }),
  ]);

  console.log(`Created ${users.length} users`);
  console.log("Seeding complete!");
}

main()
  .catch((e) => {
    console.error("Error seeding database:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
