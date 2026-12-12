// - PrismaClient: Database queries execute karne ke liye.
// - PrismaNeon: Prisma ko Neon PostgreSQL se connect karta hai.
// - DATABASE_URL: Tumhara pooled Neon connection string use karta hai.
// - prisma: Is instance ko hum future controllers aur services mein reuse karenge.


import "dotenv/config";
import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaClient } from "../generated/prisma/client.js";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not configured");
}

const adapter = new PrismaNeon({
  connectionString,
});

export const prisma = new PrismaClient({
  adapter,
});


export async function testDatabaseConnection() {
  try {
    await prisma.$connect();
    console.log("✅ Neon PostgreSQL connected successfully!");
  } catch (error) {
    console.error("❌ Database connection failed:", error);
    throw error;
  }
}