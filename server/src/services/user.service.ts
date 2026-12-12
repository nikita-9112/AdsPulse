import bcrypt from "bcryptjs";
import { prisma } from "../config/prisma.js";
import type { CreateUserInput } from "../validators/user.validator.js";
import type { LoginUserInput } from "../validators/user.validator.js";
import { generateAuthToken } from "../utils/jwt.js";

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


export async function createUser(input: CreateUserInput) {
  const normalizedEmail = input.email.toLowerCase();

  const passwordHash = await bcrypt.hash(input.password, 12);

  const user = await prisma.user.create({
    data: {
      email: normalizedEmail,
      displayName: input.displayName,
      passwordHash,
    },
    select: {
      id: true,
      email: true,
      displayName: true,
      createdAt: true,
    },
  });

  return user;
}

export async function loginUser(input: LoginUserInput) {
  const normalizedEmail = input.email.toLowerCase();

  const user = await prisma.user.findUnique({
    where: {
      email: normalizedEmail,
    },
    select: {
      id: true,
      email: true,
      displayName: true,
      passwordHash: true,
    },
  });

  // Same error for unknown email and incorrect password
  if (!user || !user.passwordHash) {
    return null;
  }

  const isPasswordValid = await bcrypt.compare(
    input.password,
    user.passwordHash
  );

  if (!isPasswordValid) {
    return null;
  }

  const token = generateAuthToken(user.id);

  return {
    user: {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
    },
    token,
  };
}

