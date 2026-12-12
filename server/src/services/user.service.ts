import { prisma } from "../config/prisma.js";

export async function fetchAllUsers() {
  return await prisma.user.findMany({
    select: {
      id: true,
      email: true,
      displayName: true,
      createdAt: true,
    },
  });
}
