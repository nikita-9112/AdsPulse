import type { Request, Response } from "express";
import {  createUser, fetchAllUsers,   loginUser, } from "../services/user.service.js";
import { prisma } from "../config/prisma.js";
import type { CreateUserInput } from "../validators/user.validator.js";
import type { LoginUserInput } from "../validators/user.validator.js";

export async function getUsers(_req: Request, res: Response) {
  try {
    const users = await fetchAllUsers();

    res.status(200).json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (error) {
    console.error("Error fetching users:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch users",
    });
  }
}

export async function registerUser(req: Request, res: Response) {
  try {
    const user = await createUser(req.body as CreateUserInput);

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: user,
    });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists",
      });
    }

    console.error("Error registering user:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to register user",
    });
  }
}

export async function loginUserController(
  req: Request,
  res: Response
) {
  try {
    const result = await loginUser(req.body as LoginUserInput);

    if (!result) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const isProduction = process.env.NODE_ENV === "production";

    res.cookie("adspulse.token", result.token, {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction?"none":"lax",
      maxAge: 24 * 60 * 60 * 1000,
      path: "/",
    });

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        user: result.user,
      },
    });
  } catch (error) {
    console.error("Error logging in:", error);

    res.status(500).json({
      success: false,
      message: "Login failed",
    });
  }
}

export async function demoLoginController(
  _req: Request,
  res: Response
) {
  try {
    const email = process.env.DEMO_USER_EMAIL;
    const password = process.env.DEMO_USER_PASSWORD;

    if (!email || !password) {
      return res.status(503).json({
        success: false,
        message: "Demo access is currently unavailable",
      });
    }

    const result = await loginUser({ email, password });

    if (!result) {
      return res.status(503).json({
        success: false,
        message: "Demo account is currently unavailable",
      });
    }

    const isProduction = process.env.NODE_ENV === "production";

    res.cookie("adspulse.token", result.token, {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? "none" : "lax",
      maxAge: 24 * 60 * 60 * 1000,
      path: "/",
    });

    return res.status(200).json({
      success: true,
      message: "Demo login successful",
      data: {
        user: result.user,
      },
    });
  } catch (error) {
    console.error("Error during demo login:", error);

    return res.status(500).json({
      success: false,
      message: "Demo login failed",
    });
  }
}

export async function getMyProfile(
  _req: Request,
  res: Response
) {
  try {
    const userId = res.locals.userId as string;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        displayName: true,
        authProvider: true,
        createdAt: true,
      },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    console.error("Error fetching profile:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch profile",
    });
  }
}


export function logoutUser(req: Request, res: Response) {
  res.clearCookie("adspulse.token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });

  return res.status(200).json({
    success: true,
    message: "Logout successful",
  });
}
